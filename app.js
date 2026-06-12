/**
 * BIMBat-Manager App Logic
 * Pure Client-Side Single Page Application (SPA)
 */

// ==========================================================================
// STATE MANAGEMENT & INITIALIZATION
// ==========================================================================
const DEFAULT_BILLING_ITEMS = [
    { code: "01", label: "Terrassement & V.R.D", budget: 120000, prevProgress: 90, currProgress: 100 },
    { code: "02", label: "Gros Œuvre Structure", budget: 450000, prevProgress: 55, currProgress: 72 },
    { code: "03", label: "Charpente / Étanchéité", budget: 180000, prevProgress: 20, currProgress: 45 },
    { code: "04", label: "Menuiseries Extérieures", budget: 150000, prevProgress: 10, currProgress: 15 },
    { code: "05", label: "Plâtrerie / Isolation", budget: 140000, prevProgress: 0, currProgress: 5 },
    { code: "06", label: "Fluides / Plomberie / CVC", budget: 220000, prevProgress: 15, currProgress: 25 },
    { code: "07", label: "Électricité Fort / Faible", budget: 120000, prevProgress: 5, currProgress: 10 }
];

const DEFAULT_GPA_DEFECTS = [
    { id: "GPA-01", title: "Fissure enduit façade Nord", location: "Extérieur, R+2", contractor: "BATISTEEL (Gros oeuvre)", severity: "Moyenne", date: "2026-05-12", deadline: "2026-06-20", status: "encours" },
    { id: "GPA-02", title: "Dysfonctionnement VMC cuisine", location: "Logt 104, Cuisine", contractor: "PLUMBINGCO (Plomberie)", severity: "Critique", date: "2026-06-01", deadline: "2026-06-10", status: "ouvert" },
    { id: "GPA-03", title: "Prise électrique non alimentée", location: "Logt 202, Séjour", contractor: "ELECPRO (Électricité)", severity: "Mineure", date: "2026-05-20", deadline: "2026-06-15", status: "resolu" }
];

const DEFAULT_DIARY_ENTRIES = [
    { date: "08 Juin 2026", weather: "Soleil ☀️", workforce: 16, note: "Ferraillage du plancher haut R+1 en cours. Pose des gaines électriques lot 07. Température idéale (22°C)." },
    { date: "05 Juin 2026", weather: "Pluie 🌧️", workforce: 10, note: "Ralentissement dû aux intempéries le matin. Démarrage de la pose des précadres bois au RDC. Réception du lot de menuiserie alu." }
];

const DEFAULT_BIM_ANNOTATIONS = [
    { id: "BIM-AN-1", title: "Fissure de retrait", text: "Fissure superficielle constatée sur la face ouest de la dalle R+1. À surveiller avant coulage de la chape.", severity: "warning", x: -4, y: 3.1, z: 2 },
    { id: "BIM-AN-2", title: "Réservation manquante", text: "Trémie d'évacuation CVC oubliée sur le plan d'exécution structure au RDC.", severity: "error", x: 2, y: 0.2, z: -3 }
];

const DEFAULT_PDF_STAMPS = {
    "PL-EXE-STR-COFFR-N0": [
        { x: 250, y: 180, type: "APPROVED", text: "VISA EXE - MOE", date: "09/06/2026" }
    ],
    "N-BA-002-RADIER": [
        { x: 300, y: 350, type: "APPROVED", text: "VISA ALPES CONTRÔLE", date: "03/06/2026" }
    ]
};

const DOC_FILES = [
    { id: "PL-EXE-STR-COFFR-N0", title: "Plan de Coffrage RDC", type: "plan", phase: "execution", rev: "Rev B", date: "24/05/2026", status: "Validé avec réserves" },
    { id: "PL-EXE-STR-COFFR-N1", title: "Plan de Coffrage R+1", type: "plan", phase: "execution", rev: "Rev A", date: "02/06/2026", status: "En cours d'examen" },
    { id: "PL-APD-ARC-COUPE", title: "Coupe Architecturale AA", type: "plan", phase: "apd", rev: "Rev A", date: "15/12/2025", status: "Validé" },
    { id: "N-BA-002-RADIER", title: "Note de calcul - Ferraillage Radier", type: "note", phase: "execution", rev: "Rev 2", date: "28/05/2026", status: "Validé" },
    { id: "N-BA-005-POTEAUX", title: "Note de calcul - Descente de charges", type: "note", phase: "execution", rev: "Rev 1", date: "04/06/2026", status: "À corriger" },
    { id: "ESQ-ARC-SCHEMA-MASSE", title: "Esquisse Plan Masse Général", type: "plan", phase: "esquisse", rev: "Rev 0", date: "10/10/2025", status: "Validé" }
];

class AppState {
    constructor() {
        this.billingItems = this.loadData("bimbat_billing", DEFAULT_BILLING_ITEMS);
        this.gpaDefects = this.loadData("bimbat_gpa", DEFAULT_GPA_DEFECTS);
        this.diaryEntries = this.loadData("bimbat_diary", DEFAULT_DIARY_ENTRIES);
        this.bimAnnotations = this.loadData("bimbat_bim_annos", DEFAULT_BIM_ANNOTATIONS);
        this.pdfStamps = this.loadData("bimbat_pdf_stamps", DEFAULT_PDF_STAMPS);
        
        this.selectedDoc = DOC_FILES[0];
        this.activeTab = "dashboard";
    }

    loadData(key, fallback) {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : fallback;
    }

    saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    saveAll() {
        this.saveData("bimbat_billing", this.billingItems);
        this.saveData("bimbat_gpa", this.gpaDefects);
        this.saveData("bimbat_diary", this.diaryEntries);
        this.saveData("bimbat_bim_annos", this.bimAnnotations);
        this.saveData("bimbat_pdf_stamps", this.pdfStamps);
    }
}

const state = new AppState();

// ==========================================================================
// SPA NAVIGATION ROUTER
// ==========================================================================
function initNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const currentTabTitle = document.getElementById("current-tab-title");
    const breadcrumbActive = document.getElementById("breadcrumb-active");

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const targetTab = item.getAttribute("data-tab");
            
            // Update nav buttons active state
            navItems.forEach(nav => nav.classList.remove("active"));
            item.classList.add("active");

            // Toggle panels
            tabPanels.forEach(panel => {
                panel.classList.remove("active");
                if(panel.id === `tab-${targetTab}`) {
                    panel.classList.add("active");
                }
            });

            state.activeTab = targetTab;
            
            // Update header breadcrumbs
            const label = item.querySelector("span").textContent;
            currentTabTitle.textContent = label;
            breadcrumbActive.textContent = label;

            // Trigger viewer adjustments if visible
            if (targetTab === "bim") {
                resizeBimCanvas();
            } else if (targetTab === "pdf") {
                resizePdfCanvas();
            }
        });
    });

    // Initial Date Display
    const dateToday = document.getElementById("date-today");
    const opt = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateToday.textContent = new Date().toLocaleDateString('fr-FR', opt);
}

// ==========================================================================
// MODULE : MAQUETTE IFC 3D (THREE.JS VIEWER & ANNOTATOR)
// ==========================================================================
let bimScene, bimCamera, bimRenderer, bimControls;
let bimObjects = [];
let annotationPins = [];
let hoveredBimObject = null;
let selectedBimObject = null;
let currentBimMode = "orbit"; // 'orbit' or 'annotate'
let isRoofHidden = false;
let pending3dClickCoord = null;

function initBimViewer() {
    const container = document.getElementById("bim-canvas-container");
    if(!container) return;

    // Create Scene & Fog
    bimScene = new THREE.Scene();
    bimScene.background = new THREE.Color(0x0f172a); // dark blue-grey slate
    bimScene.fog = new THREE.FogExp2(0x0f172a, 0.015);

    // Camera
    bimCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    bimCamera.position.set(18, 12, 18);

    // Renderer
    bimRenderer = new THREE.WebGLRenderer({ antialias: true });
    bimRenderer.setSize(container.clientWidth, container.clientHeight);
    bimRenderer.shadowMap.enabled = true;
    bimRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(bimRenderer.domElement);

    // Orbit Controls
    bimControls = new THREE.OrbitControls(bimCamera, bimRenderer.domElement);
    bimControls.enableDamping = true;
    bimControls.dampingFactor = 0.05;
    bimControls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below ground level
    bimControls.minDistance = 3;
    bimControls.maxDistance = 60;
    bimControls.target.set(0, 3, 0);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    bimScene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight1.position.set(15, 30, 10);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 2048;
    dirLight1.shadow.mapSize.height = 2048;
    dirLight1.shadow.bias = -0.0005;
    bimScene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x0ea5e9, 0.25); // Teal sky bounce
    dirLight2.position.set(-15, 10, -15);
    bimScene.add(dirLight2);

    // Grid Helper representing site boundary
    const gridHelper = new THREE.GridHelper(30, 30, 0x38bdf8, 0x334155);
    gridHelper.position.y = -0.01;
    bimScene.add(gridHelper);

    // Generate BIM Building Structure
    generateBimModel();

    // Render loop
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        
        // Rotate active annotation pins micro-animation
        const elapsed = clock.getElapsedTime();
        annotationPins.forEach(pin => {
            pin.rotation.y = elapsed * 1.5;
            pin.position.y = pin.userData.originalY + Math.sin(elapsed * 4 + pin.userData.offset) * 0.08;
        });

        bimControls.update();
        bimRenderer.render(bimScene, bimCamera);
    }
    animate();

    // Resize Handler
    window.addEventListener("resize", resizeBimCanvas);

    // Canvas Mouse Click & Hover Raycasting
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function getIntersection(e) {
        const rect = bimRenderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        
        raycaster.setFromCamera(mouse, bimCamera);
        return raycaster.intersectObjects([...bimObjects, ...annotationPins]);
    }

    // Hover effect
    container.addEventListener("mousemove", (e) => {
        if (currentBimMode === "annotate") {
            container.style.cursor = "crosshair";
            return;
        }
        
        const intersects = getIntersection(e);
        if (intersects.length > 0) {
            const hit = intersects[0].object;
            
            // Check if hovered item is an annotation pin
            if(hit.userData.isAnnotationPin) {
                container.style.cursor = "pointer";
                return;
            }

            if(hit.userData.ifcType) {
                container.style.cursor = "pointer";
                if(hoveredBimObject && hoveredBimObject !== hit) {
                    hoveredBimObject.material.color.setHex(hoveredBimObject.userData.originalColor);
                }
                hoveredBimObject = hit;
                hoveredBimObject.material.color.setHex(0x38bdf8); // Cyan highlight
            }
        } else {
            container.style.cursor = "default";
            if (hoveredBimObject) {
                hoveredBimObject.material.color.setHex(hoveredBimObject.userData.originalColor);
                hoveredBimObject = null;
            }
        }
    });

    // Click selection and action
    container.addEventListener("click", (e) => {
        const intersects = getIntersection(e);

        if (intersects.length > 0) {
            const hit = intersects[0].object;
            const pt = intersects[0].point;

            // 1. Click on Annotation Pin
            if (hit.userData.isAnnotationPin) {
                selectAnnotation(hit.userData.id);
                return;
            }

            // 2. Click in Annotation Creation Mode
            if (currentBimMode === "annotate") {
                pending3dClickCoord = { x: pt.x, y: pt.y, z: pt.z };
                document.getElementById("bim-add-anno-panel").style.display = "block";
                document.getElementById("input-anno-title").focus();
                
                // Temp indicator in viewport
                drawTempMarker(pt);
                return;
            }

            // 3. Regular selection of BIM component
            if (hit.userData.ifcType) {
                if (selectedBimObject) {
                    // Reset past selection
                    selectedBimObject.material.color.setHex(selectedBimObject.userData.originalColor);
                }
                
                selectedBimObject = hit;
                selectedBimObject.material.color.setHex(0x0ea5e9); // Accent select

                // Populate properties inspector
                document.getElementById("bim-inspector-placeholder").style.display = "none";
                const panel = document.getElementById("bim-inspector-content");
                panel.style.display = "block";

                document.getElementById("bim-prop-ifctype").textContent = hit.userData.ifcType;
                document.getElementById("bim-prop-guid").textContent = hit.userData.guid;
                document.getElementById("bim-prop-name").textContent = hit.userData.name;
                document.getElementById("bim-prop-material").textContent = hit.userData.material;
                document.getElementById("bim-prop-thickness").textContent = hit.userData.thickness;
                document.getElementById("bim-prop-volume").textContent = hit.userData.volume;
            }
        } else {
            // Clicked empty space
            if (currentBimMode !== "annotate") {
                clearBimSelection();
            }
        }
    });

    // Controls setup
    document.getElementById("btn-bim-mode-orbit").addEventListener("click", () => setBimMode("orbit"));
    document.getElementById("btn-bim-mode-annotate").addEventListener("click", () => setBimMode("annotate"));
    document.getElementById("btn-bim-reset").addEventListener("click", resetBimCamera);
    
    // Toggle Roof visibility
    document.getElementById("btn-bim-toggle-structure").addEventListener("click", (e) => {
        isRoofHidden = !isRoofHidden;
        const roofGroup = bimObjects.filter(obj => obj.userData.ifcType === "IfcRoof" || obj.userData.isRoofStructure);
        roofGroup.forEach(mesh => mesh.visible = !isRoofHidden);
        
        e.target.textContent = isRoofHidden ? "Afficher Toiture" : "Masquer Toiture";
        e.target.classList.toggle("btn-primary", isRoofHidden);
    });

    // Annotation actions
    document.getElementById("btn-anno-cancel").addEventListener("click", cancelAnnotationCreation);
    document.getElementById("btn-anno-save").addEventListener("click", saveAnnotation);

    // Hide loader
    document.getElementById("bim-loading").style.display = "none";

    // Load initial pins
    renderBimPins();
    renderBimAnnotationsList();
}

function resizeBimCanvas() {
    const container = document.getElementById("bim-canvas-container");
    if(!container || !bimRenderer || !bimCamera) return;
    
    bimCamera.aspect = container.clientWidth / container.clientHeight;
    bimCamera.updateProjectionMatrix();
    bimRenderer.setSize(container.clientWidth, container.clientHeight);
}

function setBimMode(mode) {
    currentBimMode = mode;
    const btnOrbit = document.getElementById("btn-bim-mode-orbit");
    const btnAnnotate = document.getElementById("btn-bim-mode-annotate");

    if (mode === "orbit") {
        btnOrbit.className = "btn btn-primary";
        btnAnnotate.className = "btn btn-secondary";
        cancelAnnotationCreation();
    } else {
        btnOrbit.className = "btn btn-secondary";
        btnAnnotate.className = "btn btn-primary";
        clearBimSelection();
    }
}

function clearBimSelection() {
    if (selectedBimObject) {
        selectedBimObject.material.color.setHex(selectedBimObject.userData.originalColor);
        selectedBimObject = null;
    }
    document.getElementById("bim-inspector-placeholder").style.display = "block";
    document.getElementById("bim-inspector-content").style.display = "none";
}

function resetBimCamera() {
    bimControls.reset();
    bimCamera.position.set(18, 12, 18);
    bimControls.target.set(0, 3, 0);
}

let tempMarker = null;
function drawTempMarker(pt) {
    if (tempMarker) bimScene.remove(tempMarker);
    const geom = new THREE.SphereGeometry(0.2, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xeab308, wireframe: true });
    tempMarker = new THREE.Mesh(geom, mat);
    tempMarker.position.set(pt.x, pt.y, pt.z);
    bimScene.add(tempMarker);
}

function cancelAnnotationCreation() {
    if (tempMarker) {
        bimScene.remove(tempMarker);
        tempMarker = null;
    }
    pending3dClickCoord = null;
    document.getElementById("bim-add-anno-panel").style.display = "none";
    document.getElementById("input-anno-title").value = "";
    document.getElementById("input-anno-text").value = "";
}

function saveAnnotation() {
    const title = document.getElementById("input-anno-title").value.trim();
    const text = document.getElementById("input-anno-text").value.trim();
    const severity = document.getElementById("select-anno-severity").value;

    if (!pending3dClickCoord) {
        alert("Veuillez d'abord cliquer sur la maquette 3D pour définir l'emplacement de l'annotation.");
        return;
    }

    if (!title || !text) {
        alert("Veuillez saisir un titre et une description pour l'annotation.");
        return;
    }

    const newAnno = {
        id: "BIM-AN-" + Date.now(),
        title,
        text,
        severity,
        x: pending3dClickCoord.x,
        y: pending3dClickCoord.y,
        z: pending3dClickCoord.z
    };

    state.bimAnnotations.push(newAnno);
    state.saveAll();

    // Refresh UI & scene
    renderBimPins();
    renderBimAnnotationsList();
    
    // Add to activity feed
    addRecentActivity(`Annotation BIM : "${title}" créée par Jean Prévost.`);

    cancelAnnotationCreation();
    setBimMode("orbit");
}

function selectAnnotation(id) {
    const anno = state.bimAnnotations.find(a => a.id === id);
    if (!anno) return;

    // Highlights corresponding item in panel list
    const items = document.querySelectorAll(".annotation-item");
    items.forEach(el => {
        el.style.backgroundColor = el.getAttribute("data-id") === id ? "rgba(14, 165, 233, 0.15)" : "transparent";
    });

    // Orbit camera focusing on pin coordinates
    const targetPos = new THREE.Vector3(anno.x, anno.y, anno.z);
    
    // Animate camera target movement
    gsapAnimateVector(bimControls.target, targetPos, 800);
    
    // Position camera closer
    const offset = new THREE.Vector3(6, 4, 6);
    const camPos = targetPos.clone().add(offset);
    gsapAnimateVector(bimCamera.position, camPos, 800);
}

function gsapAnimateVector(vector, target, durationMs) {
    const startTime = performance.now();
    const start = vector.clone();
    
    function step(now) {
        const progress = Math.min((now - startTime) / durationMs, 1);
        // Ease out quadratic
        const ease = progress * (2 - progress);
        
        vector.set(
            start.x + (target.x - start.x) * ease,
            start.y + (target.y - start.y) * ease,
            start.z + (target.z - start.z) * ease
        );

        if(progress < 1) {
            requestAnimationFrame(step);
        }
    }
    requestAnimationFrame(step);
}

// Procedural modeling of a beautiful concrete and steel building structure
function generateBimModel() {
    const concreteMaterial = new THREE.MeshStandardMaterial({ color: 0x8e9aaf, roughness: 0.8 }); // Structure béton
    const slabMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5759, roughness: 0.9 }); // Dalles
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }); // Murs extérieurs
    const brickMaterial = new THREE.MeshStandardMaterial({ color: 0xc97a7e, roughness: 0.7 }); // Murs intérieurs
    const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0.9 }); // Fenêtres
    const steelMaterial = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.8 }); // Garde-corps / Poteaux acier
    const pipeMaterialHot = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.5 }); // CVC Chauffage
    const pipeMaterialCold = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.5 }); // Plomberie EU

    const addMesh = (geom, mat, name, ifcType, matName, dims, vol, yOffset = 0) => {
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.y += yOffset;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = {
            ifcType,
            guid: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
            name,
            material: matName,
            thickness: dims,
            volume: vol,
            originalColor: mat.color.getHex()
        };
        bimScene.add(mesh);
        bimObjects.push(mesh);
        return mesh;
    };

    // 1. Fondations (Radier béton)
    const baseW = 16, baseD = 10, baseH = 0.4;
    addMesh(
        new THREE.BoxGeometry(baseW, baseH, baseD),
        slabMaterial,
        "Radier de fondation BA",
        "IfcSlab",
        "Béton Armé C30/37",
        "Épaisseur : 40 cm",
        `${baseW * baseD * baseH} m³`,
        baseH / 2
    );

    // 2. Niveaux : RDC, R+1, R+2
    const levelHeight = 3.0;
    const colSize = 0.4;
    const slabThick = 0.22;

    const columnPositions = [
        { x: -7, z: -4 }, { x: 0, z: -4 }, { x: 7, z: -4 },
        { x: -7, z: 4 },  { x: 0, z: 4 },  { x: 7, z: 4 },
        { x: -4, z: 0 },  { x: 4, z: 0 }
    ];

    for(let level = 0; level < 3; level++) {
        const yBase = level * levelHeight + baseH;

        // Poteaux du niveau
        columnPositions.forEach((pos, idx) => {
            const hGeom = new THREE.BoxGeometry(colSize, levelHeight - slabThick, colSize);
            addMesh(
                hGeom,
                concreteMaterial,
                `Poteau structurel P-${level}-${idx+1}`,
                "IfcColumn",
                "Béton Armé C25/30",
                "Section : 40x40 cm",
                `${colSize * colSize * (levelHeight - slabThick)} m³`,
                yBase + (levelHeight - slabThick) / 2
            );
        });

        // Dalle supérieure (Plancher haut)
        if (level < 2) {
            const slabGeom = new THREE.BoxGeometry(baseW + 0.4, slabThick, baseD + 0.4);
            addMesh(
                slabGeom,
                slabMaterial,
                `Dalle Plancher Haut R+${level}`,
                "IfcSlab",
                "Béton Armé C25/30 (Pré-dalle)",
                "Épaisseur : 22 cm",
                `${(baseW + 0.4) * (baseD + 0.4) * slabThick} m³`,
                yBase + levelHeight - slabThick / 2
            );
        }

        // Murs extérieurs (générés en fond de plan pour donner du volume)
        // RDC et R+1 ont des murs structurants
        if (level < 2) {
            // Mur du fond
            const wallBackGeom = new THREE.BoxGeometry(baseW, levelHeight - slabThick, 0.2);
            const wallB = addMesh(
                wallBackGeom,
                wallMaterial,
                `Voile de façade Nord R+${level}`,
                "IfcWallStandardCase",
                "Béton banché thermiquement isolé",
                "Épaisseur : 20 cm",
                "8.4 m³",
                yBase + (levelHeight - slabThick) / 2
            );
            wallB.position.z = -baseD/2 + 0.1;

            // Mur latéral Gauche
            const wallLeftGeom = new THREE.BoxGeometry(0.2, levelHeight - slabThick, baseD - 0.4);
            const wallL = addMesh(
                wallLeftGeom,
                wallMaterial,
                `Voile de pignon Ouest R+${level}`,
                "IfcWallStandardCase",
                "Béton banché",
                "Épaisseur : 20 cm",
                "5.2 m³",
                yBase + (levelHeight - slabThick) / 2
            );
            wallL.position.x = -baseW/2 + 0.1;
        }

        // Quelques cloisons intérieures (Briques de plâtre)
        if(level === 1) {
            const partitionGeom = new THREE.BoxGeometry(4, levelHeight - slabThick, 0.1);
            const part = addMesh(
                partitionGeom,
                brickMaterial,
                "Cloison de distribution inter-logement",
                "IfcWall",
                "Carreaux de plâtre",
                "Épaisseur : 10 cm",
                "1.1 m³",
                yBase + (levelHeight - slabThick) / 2
            );
            part.position.set(-2, 0, 1.5);
        }
    }

    // 3. Toiture (Charpente bois + couverture zinc - simulé en triangle)
    const yRoofBase = 3 * levelHeight + baseH;
    const roofGeom = new THREE.ConeGeometry(11, 3, 4);
    roofGeom.rotateY(Math.PI / 4); // Aligner les pans
    const roofMesh = addMesh(
        roofGeom,
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.4 }),
        "Couverture Zinc & Charpente Bois",
        "IfcRoof",
        "Zinc de couverture sur structure épicéa C24",
        "Surface projetée : 180 m²",
        "32.4 m³",
        yRoofBase + 1.5
    );
    roofMesh.scale.set(1.1, 1, 0.85);

    // 4. Réseaux Techniques (Gaines de Fluides fluo pour le look BIM)
    // Conduits de ventilation (Tuyau bleu)
    const pipeGeom1 = new THREE.CylinderGeometry(0.12, 0.12, 14, 8);
    pipeGeom1.rotateZ(Math.PI/2);
    const ventPipe = addMesh(
        pipeGeom1,
        pipeMaterialCold,
        "Collecteur Ventilation CVC VMC double-flux",
        "IfcFlowSegment",
        "Galva Spiralé DN 250",
        "Diamètre : 25 cm",
        "0.65 m³",
        baseH + levelHeight + 0.4 // R+1 plafond
    );
    ventPipe.position.set(0, 0, -2);

    // Conduits de chauffage (Tuyau rouge coudé)
    const pipeGeom2 = new THREE.CylinderGeometry(0.06, 0.06, 6, 8);
    const heatPipe = addMesh(
        pipeGeom2,
        pipeMaterialHot,
        "Colonne montante Chauffage",
        "IfcFlowSegment",
        "Acier Noir calorifugé DN 125",
        "Diamètre : 12.5 cm",
        "0.08 m³",
        baseH + 3 // RDC -> R+1
    );
    heatPipe.position.set(4, 0, 3);
}

function renderBimPins() {
    // Clear old pins
    annotationPins.forEach(pin => bimScene.remove(pin));
    annotationPins = [];

    // Create colored pins based on severity
    state.bimAnnotations.forEach(anno => {
        let color = 0x0ea5e9; // Info
        if (anno.severity === "warning") color = 0xeab308; // Yellow
        if (anno.severity === "error") color = 0xef4444; // Red

        // Torus / Donut geometry for a technical radar appearance
        const geom = new THREE.TorusGeometry(0.2, 0.08, 6, 16);
        geom.rotateX(Math.PI / 2); // face up
        const mat = new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide });
        
        const pin = new THREE.Mesh(geom, mat);
        pin.position.set(anno.x, anno.y, anno.z);
        
        // Custom properties
        pin.userData = {
            isAnnotationPin: true,
            id: anno.id,
            originalY: anno.y,
            offset: Math.random() * 10 // randomized wave phase
        };

        // Add inner warning core (small sphere inside ring)
        const innerGeom = new THREE.SphereGeometry(0.08, 8, 8);
        const innerMat = new THREE.MeshBasicMaterial({ color: color });
        const inner = new THREE.Mesh(innerGeom, innerMat);
        pin.add(inner);

        bimScene.add(pin);
        annotationPins.push(pin);
    });
}

function renderBimAnnotationsList() {
    const listContainer = document.getElementById("bim-annotations-list");
    if(!listContainer) return;
    
    listContainer.innerHTML = "";

    if (state.bimAnnotations.length === 0) {
        listContainer.innerHTML = `<li class="placeholder-text">Aucune annotation.</li>`;
        return;
    }

    state.bimAnnotations.forEach(anno => {
        const li = document.createElement("li");
        li.className = "annotation-item";
        li.setAttribute("data-id", anno.id);
        
        li.innerHTML = `
            <div class="anno-header">
                <span>
                    <span class="severity-dot ${anno.severity}"></span>
                    <strong>${anno.title}</strong>
                </span>
                <button class="btn btn-stamp btn-stamp-red btn-delete-anno" style="font-size: 0.65rem; padding: 0.1rem 0.3rem;" data-id="${anno.id}">X</button>
            </div>
            <div class="anno-desc">${anno.text}</div>
            <div class="meta-row mt-1" style="font-size:0.65rem; margin-bottom:0;">
                <span>X: ${anno.x.toFixed(2)} | Y: ${anno.y.toFixed(2)}</span>
                <span style="color:var(--primary); font-weight:600;">Zoomer</span>
            </div>
        `;

        // Click on item selects it
        li.addEventListener("click", (e) => {
            if (e.target.classList.contains("btn-delete-anno")) {
                e.stopPropagation();
                deleteBimAnnotation(anno.id);
                return;
            }
            selectAnnotation(anno.id);
        });

        listContainer.appendChild(li);
    });
}

function deleteBimAnnotation(id) {
    state.bimAnnotations = state.bimAnnotations.filter(a => a.id !== id);
    state.saveAll();
    renderBimPins();
    renderBimAnnotationsList();
    addRecentActivity(`Annotation BIM supprimée.`);
}

// ==========================================================================
// MODULE : PLANS & CALCULS (INTERACTIVE VECTOR CANVAS VIEWER & NOTES)
// ==========================================================================
let pdfCanvas, pdfCtx;
let pdfScale = 1.0;
let pdfPan = { x: 0, y: 0 };
let isPdfDragging = false;
let pdfDragStart = { x: 0, y: 0 };
let activeLayers = { structure: true, fluids: true, electric: true };
let activeStampType = null; // 'APPROVED' or 'REJECTED'

function initPdfViewer() {
    pdfCanvas = document.getElementById("pdf-canvas");
    const container = document.getElementById("pdf-canvas-container");
    if (!pdfCanvas || !container) return;

    pdfCtx = pdfCanvas.getContext("2d");

    // Init canvas dimensions
    resizePdfCanvas();

    // Event Listeners for Panning & Zooming
    pdfCanvas.addEventListener("mousedown", (e) => {
        isPdfDragging = true;
        pdfDragStart = { x: e.clientX - pdfPan.x, y: e.clientY - pdfPan.y };
    });

    window.addEventListener("mousemove", (e) => {
        if (!isPdfDragging) return;
        pdfPan.x = e.clientX - pdfDragStart.x;
        pdfPan.y = e.clientY - pdfDragStart.y;
        drawPdfDocument();
    });

    window.addEventListener("mouseup", () => {
        isPdfDragging = false;
    });

    // Zooming via Wheel
    container.addEventListener("wheel", (e) => {
        e.preventDefault();
        const rect = pdfCanvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left - pdfPan.x;
        const mouseY = e.clientY - rect.top - pdfPan.y;

        const zoomFactor = 1.1;
        const scaleChange = e.deltaY < 0 ? zoomFactor : 1 / zoomFactor;
        
        // Prevent extreme zoom
        if(pdfScale * scaleChange < 0.3 || pdfScale * scaleChange > 6.0) return;

        pdfPan.x -= mouseX * (scaleChange - 1);
        pdfPan.y -= mouseY * (scaleChange - 1);
        pdfScale *= scaleChange;
        
        drawPdfDocument();
    });

    // Double-click to place stamp
    pdfCanvas.addEventListener("dblclick", (e) => {
        if (!activeStampType) return;
        
        const rect = pdfCanvas.getBoundingClientRect();
        const canvasX = (e.clientX - rect.left - pdfPan.x) / pdfScale;
        const canvasY = (e.clientY - rect.top - pdfPan.y) / pdfScale;

        const text = activeStampType === "APPROVED" ? "VALIDE - VISA MOE" : "À CORRIGER - REJET MOE";
        const newStamp = {
            x: canvasX,
            y: canvasY,
            type: activeStampType,
            text: text,
            date: new Date().toLocaleDateString("fr-FR")
        };

        if(!state.pdfStamps[state.selectedDoc.id]) {
            state.pdfStamps[state.selectedDoc.id] = [];
        }
        
        state.pdfStamps[state.selectedDoc.id].push(newStamp);
        state.saveAll();

        drawPdfDocument();
        showToast("Tampon appliqué avec succès !");

        // Clear active stamp tool selection
        resetStampsControls();
        addRecentActivity(`Tampon "${text}" appliqué sur le document ${state.selectedDoc.title}.`);
    });

    // Toolbar buttons
    document.getElementById("btn-pdf-zoom-in").addEventListener("click", () => {
        pdfScale *= 1.25;
        drawPdfDocument();
    });
    document.getElementById("btn-pdf-zoom-out").addEventListener("click", () => {
        pdfScale /= 1.25;
        drawPdfDocument();
    });
    document.getElementById("btn-pdf-zoom-reset").addEventListener("click", () => {
        pdfScale = 1.0;
        pdfPan = { x: 0, y: 0 };
        drawPdfDocument();
    });

    // Layer checkboxes
    document.getElementById("layer-structure").addEventListener("change", (e) => {
        activeLayers.structure = e.target.checked;
        drawPdfDocument();
    });
    document.getElementById("layer-fluids").addEventListener("change", (e) => {
        activeLayers.fluids = e.target.checked;
        drawPdfDocument();
    });
    document.getElementById("layer-electric").addEventListener("change", (e) => {
        activeLayers.electric = e.target.checked;
        drawPdfDocument();
    });

    // Stamp Buttons toggles
    const btnApprouve = document.getElementById("btn-stamp-approuve");
    const btnRefuse = document.getElementById("btn-stamp-refuse");

    btnApprouve.addEventListener("click", () => {
        if(activeStampType === "APPROVED") {
            resetStampsControls();
        } else {
            activeStampType = "APPROVED";
            btnApprouve.classList.add("selected");
            btnRefuse.classList.remove("selected");
            showToast("Double-cliquez sur le plan pour apposer le visa de validation.");
        }
    });

    btnRefuse.addEventListener("click", () => {
        if(activeStampType === "REJECTED") {
            resetStampsControls();
        } else {
            activeStampType = "REJECTED";
            btnRefuse.classList.add("selected");
            btnApprouve.classList.remove("selected");
            showToast("Double-cliquez sur le plan pour apposer la marque de correction.");
        }
    });

    // Document Filter selector
    document.getElementById("select-doc-phase").addEventListener("change", (e) => {
        renderDocumentLists(e.target.value);
    });

    // Load initial documents
    renderDocumentLists();
}

function resetStampsControls() {
    activeStampType = null;
    document.getElementById("btn-stamp-approuve").classList.remove("selected");
    document.getElementById("btn-stamp-refuse").classList.remove("selected");
}

function showToast(msg) {
    const toast = document.getElementById("pdf-viewer-toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

function resizePdfCanvas() {
    const container = document.getElementById("pdf-canvas-container");
    if (!pdfCanvas || !container) return;
    pdfCanvas.width = container.clientWidth;
    pdfCanvas.height = container.clientHeight;
    drawPdfDocument();
}

function renderDocumentLists(filterPhase = "execution") {
    const plansList = document.getElementById("pdf-plans-list");
    const notesList = document.getElementById("pdf-notes-list");
    
    if(!plansList || !notesList) return;

    plansList.innerHTML = "";
    notesList.innerHTML = "";

    const docsFiltered = DOC_FILES.filter(doc => filterPhase === "all" || doc.phase === filterPhase);

    docsFiltered.forEach(doc => {
        const li = document.createElement("li");
        li.className = `doc-item ${state.selectedDoc.id === doc.id ? "active" : ""}`;
        
        let statusClass = "attente";
        if(doc.status === "Validé") statusClass = "valide";
        if(doc.status === "À corriger") statusClass = "correction";

        li.innerHTML = `
            <span>${doc.title} <span class="badge-accent">${doc.rev}</span></span>
            <span class="status-dot ${statusClass}" title="${doc.status}"></span>
        `;

        li.addEventListener("click", () => {
            state.selectedDoc = doc;
            document.querySelectorAll(".doc-item").forEach(item => item.classList.remove("active"));
            li.classList.add("active");
            
            // Show meta panel
            const metaPanel = document.getElementById("doc-meta-panel");
            metaPanel.style.display = "block";
            document.getElementById("doc-meta-ref").textContent = doc.id;
            document.getElementById("doc-meta-title").textContent = doc.title;
            document.getElementById("doc-meta-rev").textContent = doc.rev;
            document.getElementById("doc-meta-status").textContent = doc.status;
            document.getElementById("doc-meta-date").textContent = doc.date;

            // Manage toolbar displays (no layers or stamps for calculation note reports)
            const stampControls = document.getElementById("pdf-stamp-controls");
            if (doc.type === "note") {
                stampControls.style.display = "none";
            } else {
                stampControls.style.display = "flex";
            }

            resetStampsControls();
            
            // Re-render
            pdfScale = 1.0;
            pdfPan = { x: 0, y: 0 };
            drawPdfDocument();
        });

        if (doc.type === "plan") {
            plansList.appendChild(li);
        } else {
            notesList.appendChild(li);
        }
    });

    // Auto click first item if none selected
    if(docsFiltered.length > 0 && !docsFiltered.some(d => d.id === state.selectedDoc.id)) {
        plansList.firstChild ? plansList.firstChild.click() : (notesList.firstChild && notesList.firstChild.click());
    } else {
        // Just trigger metadata load on load
        const match = docsFiltered.find(d => d.id === state.selectedDoc.id);
        if(match) {
            const metaPanel = document.getElementById("doc-meta-panel");
            metaPanel.style.display = "block";
            document.getElementById("doc-meta-ref").textContent = match.id;
            document.getElementById("doc-meta-title").textContent = match.title;
            document.getElementById("doc-meta-rev").textContent = match.rev;
            document.getElementById("doc-meta-status").textContent = match.status;
            document.getElementById("doc-meta-date").textContent = match.date;
        }
    }
}

// Vector graphics generator simulation of building layouts & calculation sheets
function drawPdfDocument() {
    if(!pdfCtx || !pdfCanvas) return;

    // Clear Canvas with dark slate background
    pdfCtx.fillStyle = "#1e1e24";
    pdfCtx.fillRect(0, 0, pdfCanvas.width, pdfCanvas.height);

    pdfCtx.save();
    // Apply zooming & panning coordinates transformations
    pdfCtx.translate(pdfPan.x, pdfPan.y);
    pdfCtx.scale(pdfScale, pdfScale);

    if (state.selectedDoc.type === "plan") {
        drawArchitectPlan();
    } else {
        drawCalculationReport();
    }

    // Draw placed stamps
    const stamps = state.pdfStamps[state.selectedDoc.id] || [];
    stamps.forEach(stamp => {
        pdfCtx.save();
        pdfCtx.translate(stamp.x, stamp.y);
        pdfCtx.rotate(-0.08); // Slight angle for realistic physical ink stamp effect

        const isApp = stamp.type === "APPROVED";
        pdfCtx.strokeStyle = isApp ? "#10b981" : "#ef4444";
        pdfCtx.lineWidth = 3;
        
        // Stamp rectangle
        pdfCtx.strokeRect(-80, -25, 160, 50);
        pdfCtx.strokeRect(-83, -28, 166, 56); // Double outline

        // Stamp text
        pdfCtx.fillStyle = isApp ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)";
        pdfCtx.fillRect(-80, -25, 160, 50);

        pdfCtx.fillStyle = isApp ? "#10b981" : "#ef4444";
        pdfCtx.font = "bold 11px sans-serif";
        pdfCtx.textAlign = "center";
        pdfCtx.fillText(stamp.text, 0, -5);

        pdfCtx.font = "bold 9px sans-serif";
        pdfCtx.fillText(`DATE : ${stamp.date}`, 0, 10);
        pdfCtx.fillText("BIMBAT-MANAGER", 0, 20);

        pdfCtx.restore();
    });

    pdfCtx.restore();
}

function drawArchitectPlan() {
    // 1. Grid Axes (A, B, C, 1, 2, 3)
    pdfCtx.strokeStyle = "rgba(255,255,255,0.06)";
    pdfCtx.lineWidth = 1;
    const gridSpacing = 120;
    
    // Vertical gridlines
    for (let x = 80; x < 800; x += gridSpacing) {
        pdfCtx.beginPath();
        pdfCtx.moveTo(x, 40);
        pdfCtx.lineTo(x, 480);
        pdfCtx.stroke();
        
        pdfCtx.fillStyle = "rgba(255,255,255,0.2)";
        pdfCtx.font = "10px monospace";
        pdfCtx.fillText(String.fromCharCode(65 + Math.floor((x-80)/gridSpacing)), x - 4, 30);
    }

    // Horizontal gridlines
    for (let y = 80; y < 480; y += gridSpacing) {
        pdfCtx.beginPath();
        pdfCtx.moveTo(40, y);
        pdfCtx.lineTo(720, y);
        pdfCtx.stroke();

        pdfCtx.fillStyle = "rgba(255,255,255,0.2)";
        pdfCtx.font = "10px monospace";
        pdfCtx.fillText(String(1 + Math.floor((y-80)/gridSpacing)), 25, y + 4);
    }

    // 2. Structural Layer (Walls, Columns, Slabs)
    if (activeLayers.structure) {
        pdfCtx.strokeStyle = "#94a3b8"; // Steel Blue/Grey
        pdfCtx.lineWidth = 3;

        // Outer walls perimeter
        pdfCtx.strokeRect(80, 80, 520, 320);

        // Core Elevator shaft
        pdfCtx.strokeRect(320, 200, 120, 80);
        pdfCtx.fillStyle = "rgba(148, 163, 184, 0.15)";
        pdfCtx.fillRect(320, 200, 120, 80);
        pdfCtx.beginPath();
        pdfCtx.moveTo(320, 200); pdfCtx.lineTo(440, 280);
        pdfCtx.moveTo(440, 200); pdfCtx.lineTo(320, 280);
        pdfCtx.stroke();

        // Structural Columns (Poteaux 40x40)
        pdfCtx.fillStyle = "#cbd5e1";
        const columnCoords = [
            { x: 80, y: 80 }, { x: 320, y: 80 }, { x: 600, y: 80 },
            { x: 80, y: 240 }, { x: 600, y: 240 },
            { x: 80, y: 400 }, { x: 320, y: 400 }, { x: 600, y: 400 }
        ];
        columnCoords.forEach(c => {
            pdfCtx.fillRect(c.x - 8, c.y - 8, 16, 16);
            pdfCtx.strokeRect(c.x - 8, c.y - 8, 16, 16);
        });

        // Dimensions text
        pdfCtx.fillStyle = "rgba(255,255,255,0.4)";
        pdfCtx.font = "italic 9px sans-serif";
        pdfCtx.fillText("Double Voile 20cm", 95, 73);
        pdfCtx.fillText("Trémie CVC 60x60", 450, 215);

        // Room Labels
        pdfCtx.fillStyle = "white";
        pdfCtx.font = "bold 11px sans-serif";
        pdfCtx.fillText("SECTION TECHNIQUE - CRÈCHE", 140, 160);
        pdfCtx.fillText("ZONE MULTI-ACCUEIL", 140, 320);
        pdfCtx.fillText("LOGISTIC HALL", 470, 330);
    }

    // 3. Fluids / CVC Layer (Gaines de ventilation)
    if (activeLayers.fluids) {
        pdfCtx.strokeStyle = "#0ea5e9"; // Cyan
        pdfCtx.lineWidth = 2.5;

        // Draw duct routing
        pdfCtx.beginPath();
        pdfCtx.moveTo(380, 240); // starting at CVC shaft
        pdfCtx.lineTo(380, 140);
        pdfCtx.lineTo(160, 140);
        pdfCtx.lineTo(160, 180);
        
        pdfCtx.moveTo(380, 240);
        pdfCtx.lineTo(520, 240);
        pdfCtx.lineTo(520, 300);
        pdfCtx.stroke();

        // Draw diffuser grids
        const diffusers = [
            {x: 160, y: 180}, {x: 240, y: 140}, {x: 520, y: 300}
        ];
        diffusers.forEach(d => {
            pdfCtx.fillStyle = "rgba(14, 165, 233, 0.2)";
            pdfCtx.fillRect(d.x - 8, d.y - 8, 16, 16);
            pdfCtx.strokeRect(d.x - 8, d.y - 8, 16, 16);
            pdfCtx.beginPath();
            pdfCtx.moveTo(d.x-8, d.y-8); pdfCtx.lineTo(d.x+8, d.y+8);
            pdfCtx.stroke();
        });

        pdfCtx.fillStyle = "#38bdf8";
        pdfCtx.font = "8px sans-serif";
        pdfCtx.fillText("Gaine VMC extraction", 245, 134);
    }

    // 4. Electrical Layer (Chemins de câbles & luminaires)
    if (activeLayers.electric) {
        pdfCtx.strokeStyle = "#fbbf24"; // Yellow
        pdfCtx.lineWidth = 1.5;
        pdfCtx.setLineDash([5, 4]);

        pdfCtx.beginPath();
        pdfCtx.moveTo(350, 220); // Elec cupboard
        pdfCtx.lineTo(120, 220);
        pdfCtx.lineTo(120, 350);
        pdfCtx.lineTo(300, 350);

        pdfCtx.moveTo(350, 220);
        pdfCtx.lineTo(550, 220);
        pdfCtx.lineTo(550, 350);
        pdfCtx.stroke();
        pdfCtx.setLineDash([]); // Reset dash

        // Draw lights icons
        const lights = [
            {x: 120, y: 260}, {x: 120, y: 320}, {x: 200, y: 350}, {x: 550, y: 260}, {x: 550, y: 320}
        ];
        lights.forEach(l => {
            pdfCtx.fillStyle = "rgba(251, 191, 36, 0.3)";
            pdfCtx.beginPath();
            pdfCtx.arc(l.x, l.y, 5, 0, Math.PI*2);
            pdfCtx.fill();
            pdfCtx.stroke();
        });

        pdfCtx.fillStyle = "#f59e0b";
        pdfCtx.font = "8px sans-serif";
        pdfCtx.fillText("Chemin de câbles CFO/Cfi", 130, 215);
    }

    // Title Block (Cartouche de Plan)
    pdfCtx.fillStyle = "rgba(15, 23, 42, 0.9)";
    pdfCtx.fillRect(400, 300, 200, 100);
    pdfCtx.strokeStyle = "#475569";
    pdfCtx.strokeRect(400, 300, 200, 100);

    pdfCtx.fillStyle = "white";
    pdfCtx.font = "bold 9px sans-serif";
    pdfCtx.fillText("BIMBAT-INGÉNIERIE", 410, 318);
    pdfCtx.font = "8px sans-serif";
    pdfCtx.fillStyle = "#cbd5e1";
    pdfCtx.fillText(`PROJET: Résidence Les Lilas`, 410, 332);
    pdfCtx.fillText(`PLAN: ${state.selectedDoc.title}`, 410, 346);
    pdfCtx.fillText(`PHASE: Exécution  |  REF: ${state.selectedDoc.id}`, 410, 360);
    pdfCtx.fillText(`ÉCHELLE: 1/100e   |  INDICE: ${state.selectedDoc.rev}`, 410, 374);
    pdfCtx.fillText(`DATE: ${state.selectedDoc.date}`, 410, 388);
}

function drawCalculationReport() {
    // Draw an engineering calculation report sheet layout
    pdfCtx.fillStyle = "white";
    pdfCtx.fillRect(40, 40, 560, 520); // White paper sheet simulator
    
    pdfCtx.fillStyle = "#1e1b4b"; // Dark text
    pdfCtx.font = "bold 14px sans-serif";
    pdfCtx.fillText("RAPPORT DE CALCUL DE STRUCTURES", 60, 80);
    
    pdfCtx.strokeStyle = "#cbd5e1";
    pdfCtx.lineWidth = 1;
    pdfCtx.beginPath();
    pdfCtx.moveTo(60, 90);
    pdfCtx.lineTo(580, 90);
    pdfCtx.stroke();

    pdfCtx.font = "italic 9px sans-serif";
    pdfCtx.fillStyle = "#64748b";
    pdfCtx.fillText(`Document de calcul technique généré par BIMBat - Phase EXE - Réf: ${state.selectedDoc.id}`, 60, 105);

    pdfCtx.fillStyle = "#0f172a";
    pdfCtx.font = "bold 10px sans-serif";
    pdfCtx.fillText("1. Paramètres géométriques et hypothèses de charges :", 60, 130);

    pdfCtx.font = "9px sans-serif";
    pdfCtx.fillText("• Béton de structure : C25/30  (fck = 25 MPa, fctm = 2.6 MPa)", 80, 150);
    pdfCtx.fillText("• Aciers longitudinaux : Fe E 500-3 (B500B, fyk = 500 MPa)", 80, 165);
    pdfCtx.fillText("• Charges permanentes (G) : Structure + chape + cloisonnement = 6.80 kN/m²", 80, 180);
    pdfCtx.fillText("• Charges d'exploitation (Q) : Locaux crèche / scolaires = 3.50 kN/m²", 80, 195);

    pdfCtx.font = "bold 10px sans-serif";
    pdfCtx.fillText("2. Résultats des calculs de ferraillage (Eurocode 2) :", 60, 230);

    // Render calculation tables
    pdfCtx.fillStyle = "#f1f5f9";
    pdfCtx.fillRect(60, 245, 520, 90);
    pdfCtx.strokeRect(60, 245, 520, 90);

    // Table headers
    pdfCtx.fillStyle = "#334155";
    pdfCtx.font = "bold 8px sans-serif";
    pdfCtx.fillText("Désignation Section", 70, 260);
    pdfCtx.fillText("Effort Msd (kN.m)", 180, 260);
    pdfCtx.fillText("Ferraillage Th. (cm²)", 290, 260);
    pdfCtx.fillText("Ferraillage Réel (Nbr / Diam)", 400, 260);

    pdfCtx.strokeStyle = "#94a3b8";
    pdfCtx.beginPath();
    pdfCtx.moveTo(60, 266);
    pdfCtx.lineTo(580, 266);
    pdfCtx.stroke();

    // Table rows
    pdfCtx.fillStyle = "#0f172a";
    pdfCtx.font = "8px sans-serif";
    
    pdfCtx.fillText("Poutre continue BA R+1 (30x50)", 70, 285);
    pdfCtx.fillText("245.80 kN.m (à l'ELU)", 180, 285);
    pdfCtx.fillText("11.24 cm²", 290, 285);
    pdfCtx.fillText("6 HA 16 (12.06 cm²)", 400, 285);

    pdfCtx.fillText("Dalle pleine portée 5.4m", 70, 305);
    pdfCtx.fillText("42.50 kN.m / ml", 180, 305);
    pdfCtx.fillText("5.10 cm²/ml", 290, 305);
    pdfCtx.fillText("Maille ST25C + ST10", 400, 305);

    pdfCtx.fillText("Linteau L3 (Gros oeuvre)", 70, 325);
    pdfCtx.fillText("18.40 kN.m", 180, 325);
    pdfCtx.fillText("2.04 cm²", 290, 325);
    pdfCtx.fillText("2 HA 12 (2.26 cm²)", 400, 325);

    // Engineering stamp placeholder block
    pdfCtx.fillStyle = "#f8fafc";
    pdfCtx.fillRect(60, 360, 280, 120);
    pdfCtx.strokeRect(60, 360, 280, 120);

    pdfCtx.fillStyle = "#1e293b";
    pdfCtx.font = "bold 9px sans-serif";
    pdfCtx.fillText("VISA DU CONTRÔLEUR TECHNIQUE", 70, 378);
    pdfCtx.font = "8px sans-serif";
    pdfCtx.fillText("Organisme de contrôle agréé : Alpes Contrôle", 70, 395);
    pdfCtx.fillText("Statut d'avis : AVIS FAVORABLE (SANS RÉSERVE)", 70, 410);
    pdfCtx.fillText("Date de visa : 03 Juin 2026", 70, 425);
    pdfCtx.fillText("Ingénieur chargé d'affaires : R. Dupont", 70, 440);
}

// ==========================================================================
// MODULE : FACTURATION (SITUATIONS DE TRAVAUX CALCULATOR)
// ==========================================================================
function initBillingModule() {
    renderBillingTable();
    calculateBillingTotals();

    // Setup invoice generation modal trigger
    document.getElementById("btn-billing-invoice-gen").addEventListener("click", () => {
        populatePrintInvoice();
        document.getElementById("invoice-modal").classList.add("active");
    });

    document.getElementById("btn-close-invoice-modal").addEventListener("click", () => {
        document.getElementById("invoice-modal").classList.remove("active");
    });
}

function renderBillingTable() {
    const tbody = document.getElementById("billing-items-tbody");
    if(!tbody) return;
    
    tbody.innerHTML = "";

    state.billingItems.forEach((item, index) => {
        const tr = document.createElement("tr");

        const mcontract = item.budget;
        const prevSum = (item.prevProgress / 100) * mcontract;
        const currSum = (item.currProgress / 100) * mcontract;
        const periodSum = currSum - prevSum;

        tr.innerHTML = `
            <td><strong>L-${item.code}</strong></td>
            <td>${item.label}</td>
            <td class="text-right">${formatCurrency(mcontract)}</td>
            <td class="text-center">${item.prevProgress} %</td>
            <td class="text-center">
                <div class="slider-container">
                    <input type="range" min="${item.prevProgress}" max="100" value="${item.currProgress}" class="billing-range" data-index="${index}">
                    <span id="slider-val-${index}">${item.currProgress}%</span>
                </div>
            </td>
            <td class="text-right text-muted">${formatCurrency(prevSum)}</td>
            <td class="text-right">${formatCurrency(currSum)}</td>
            <td class="text-right" style="font-weight: 600; color:var(--primary);">${formatCurrency(periodSum)}</td>
        `;

        // Event listener for sliders
        const slider = tr.querySelector(".billing-range");
        slider.addEventListener("input", (e) => {
            const val = parseInt(e.target.value);
            document.getElementById(`slider-val-${index}`).textContent = val + "%";
            
            // Update state
            state.billingItems[index].currProgress = val;
            state.saveAll();
            
            // Recalculate values
            updateTableRowValues(tr, item, val);
            calculateBillingTotals();
        });

        tbody.appendChild(tr);
    });
}

function updateTableRowValues(row, item, currentProgressVal) {
    const mcontract = item.budget;
    const prevSum = (item.prevProgress / 100) * mcontract;
    const currSum = (currentProgressVal / 100) * mcontract;
    const periodSum = currSum - prevSum;

    // Row cell outputs updates (cells at indices 6, 7 in the row)
    const tdCells = row.querySelectorAll("td");
    tdCells[6].textContent = formatCurrency(currSum);
    tdCells[7].textContent = formatCurrency(periodSum);
}

function calculateBillingTotals() {
    let totalContract = 0;
    let totalPrevSum = 0;
    let totalCurrSum = 0;
    let totalPeriodRaw = 0;

    state.billingItems.forEach(item => {
        const mcontract = item.budget;
        totalContract += mcontract;
        totalPrevSum += (item.prevProgress / 100) * mcontract;
        
        const currSum = (item.currProgress / 100) * mcontract;
        totalCurrSum += currSum;
        totalPeriodRaw += (currSum - ((item.prevProgress / 100) * mcontract));
    });

    const globalPercent = (totalCurrSum / totalContract) * 100;
    const retentionDeduction = totalPeriodRaw * 0.05; // 5% warranty retention
    const netHT = totalPeriodRaw - retentionDeduction;
    const tva = netHT * 0.20;
    const netTTC = netHT + tva;

    // Display updates on billing panel UI
    document.getElementById("bill-total-contract").textContent = formatCurrency(totalContract);
    document.getElementById("bill-cumulated-total").textContent = formatCurrency(totalCurrSum);
    document.getElementById("bill-global-percent").textContent = globalPercent.toFixed(2) + " %";
    
    document.getElementById("bill-period-raw").textContent = formatCurrency(totalPeriodRaw);
    document.getElementById("bill-retention-deduction").textContent = "- " + formatCurrency(retentionDeduction);
    document.getElementById("bill-net-ht").textContent = formatCurrency(netHT);
    document.getElementById("bill-tva").textContent = formatCurrency(tva);
    document.getElementById("bill-net-ttc").textContent = formatCurrency(netTTC);

    // Update global dashboard stats too
    const statBilledPercent = document.getElementById("stat-billed-percent");
    if (statBilledPercent) {
        statBilledPercent.textContent = globalPercent.toFixed(1) + "%";
        statBilledPercent.nextElementSibling.textContent = `${formatCurrency(totalCurrSum)} HT sur ${formatCurrency(totalContract)}`;
    }
}

function populatePrintInvoice() {
    const tbody = document.getElementById("print-invoice-tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    let totalContract = 0;
    let totalPrevSum = 0;
    let totalCurrSum = 0;
    let totalPeriodRaw = 0;

    state.billingItems.forEach(item => {
        const mcontract = item.budget;
        const currSum = (item.currProgress / 100) * mcontract;
        const prevSum = (item.prevProgress / 100) * mcontract;
        const periodSum = currSum - prevSum;

        totalContract += mcontract;
        totalPrevSum += prevSum;
        totalCurrSum += currSum;
        totalPeriodRaw += periodSum;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>Lot ${item.code}</strong></td>
            <td>${item.label}</td>
            <td class="text-right">${formatCurrency(mcontract)}</td>
            <td class="text-center">${item.currProgress}%</td>
            <td class="text-right">${formatCurrency(currSum)}</td>
        `;
        tbody.appendChild(tr);
    });

    const retention = totalPeriodRaw * 0.05;
    const netHT = totalPeriodRaw - retention;
    const tva = netHT * 0.20;
    const netTTC = netHT + tva;

    // Populating modal invoice values
    document.getElementById("invoice-print-cumul-ht").textContent = formatCurrency(totalCurrSum);
    document.getElementById("invoice-print-prev-ht").textContent = formatCurrency(totalPrevSum);
    document.getElementById("invoice-print-period-raw").textContent = formatCurrency(totalPeriodRaw);
    document.getElementById("invoice-print-retention").textContent = "- " + formatCurrency(retention);
    document.getElementById("invoice-print-net-ht").textContent = formatCurrency(netHT);
    document.getElementById("invoice-print-tva").textContent = formatCurrency(tva);
    document.getElementById("invoice-print-net-ttc").textContent = formatCurrency(netTTC);
}

function formatCurrency(val) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val);
}

// ==========================================================================
// MODULE : JOURNAL DE CHANTIER & GARANTIE PARFAIT ACHÈVEMENT (GPA)
// ==========================================================================
function initSiteJournalModule() {
    // 1. Journal Form submission
    const formDiary = document.getElementById("form-site-diary");
    if (formDiary) {
        formDiary.addEventListener("submit", (e) => {
            e.preventDefault();
            const weather = document.querySelector('input[name="weather"]:checked').value;
            const workforce = parseInt(document.getElementById("diary-workforce").value);
            const notes = document.getElementById("diary-observations").value.trim();

            if (!notes) {
                alert("Veuillez saisir les observations de la journée.");
                return;
            }

            const todayStr = new Date().toLocaleDateString("fr-FR", { day: '2-digit', month: 'short', year: 'numeric' });
            
            const newEntry = {
                date: todayStr,
                weather,
                workforce,
                note: notes
            };

            state.diaryEntries.unshift(newEntry); // Prepend to show newest first
            state.saveAll();

            renderDiaryHistory();
            formDiary.reset();
            
            addRecentActivity(`Journal de chantier créé pour le ${todayStr}.`);
            showToast("Journée enregistrée dans le journal.");
        });
    }

    // 2. GPA Panel events
    const btnToggleGpa = document.getElementById("btn-gpa-toggle-form");
    const gpaPanel = document.getElementById("gpa-form-panel");
    const btnGpaCancel = document.getElementById("btn-gpa-cancel");
    
    if (btnToggleGpa) {
        btnToggleGpa.addEventListener("click", () => {
            gpaPanel.style.display = gpaPanel.style.display === "none" ? "block" : "none";
        });
    }

    if (btnGpaCancel) {
        btnGpaCancel.addEventListener("click", () => {
            gpaPanel.style.display = "none";
            document.getElementById("form-gpa-defect").reset();
        });
    }

    // Submit new GPA defect
    const formGpa = document.getElementById("form-gpa-defect");
    if(formGpa) {
        formGpa.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("gpa-title").value.trim();
            const contractor = document.getElementById("gpa-contractor").value;
            const location = document.getElementById("gpa-location").value.trim();
            const severity = document.getElementById("gpa-severity").value;
            const deadline = document.getElementById("gpa-deadline").value;

            const newDefect = {
                id: "GPA-0" + (state.gpaDefects.length + 1),
                title,
                location,
                contractor,
                severity,
                date: new Date().toISOString().split('T')[0],
                deadline,
                status: "ouvert"
            };

            state.gpaDefects.unshift(newDefect);
            state.saveAll();

            renderGpaTable();
            gpaPanel.style.display = "none";
            formGpa.reset();

            addRecentActivity(`Désordre GPA déclaré : "${title}" attribué à ${contractor}.`);
        });
    }

    // Setup initial lists
    renderDiaryHistory();
    renderGpaTable();
}

function renderDiaryHistory() {
    const list = document.getElementById("diary-history-list");
    if(!list) return;

    list.innerHTML = "";
    state.diaryEntries.forEach(entry => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div class="diary-meta">
                <span>Journée du : ${entry.date} (${entry.weather})</span>
                <span>Effectif : ${entry.workforce} pers.</span>
            </div>
            <p>${entry.note}</p>
        `;
        list.appendChild(li);
    });
}

function renderGpaTable() {
    const tbody = document.getElementById("gpa-defects-tbody");
    if(!tbody) return;

    tbody.innerHTML = "";

    state.gpaDefects.forEach(defect => {
        const tr = document.createElement("tr");

        let statusText = "Non résolu";
        if(defect.status === "resolu") statusText = "Levée";
        if(defect.status === "encours") statusText = "En traitement";

        const formattedDeclareDate = formatDateString(defect.date);
        const formattedDeadline = formatDateString(defect.deadline);

        tr.innerHTML = `
            <td><strong>${defect.id}</strong></td>
            <td><strong>${defect.title}</strong></td>
            <td>${defect.location}</td>
            <td>${defect.contractor}</td>
            <td><span class="badge-accent">${defect.severity}</span></td>
            <td>${formattedDeclareDate}</td>
            <td><span class="${isOverdue(defect.deadline) && defect.status !== 'resolu' ? 'text-danger font-weight-bold' : ''}">${formattedDeadline}</span></td>
            <td><span class="badge-status ${defect.status}">${statusText}</span></td>
            <td>
                ${defect.status !== 'resolu' ? 
                    `<button class="btn btn-secondary btn-gpa-resolve" style="font-size:0.7rem; padding: 0.25rem 0.5rem;" data-id="${defect.id}">Lever la réserve</button>` : 
                    `<span class="text-success" style="font-size:0.75rem; font-weight:600;">Réglé</span>`
                }
            </td>
        `;

        const btnResolve = tr.querySelector(".btn-gpa-resolve");
        if(btnResolve) {
            btnResolve.addEventListener("click", () => {
                resolveGpaDefect(defect.id);
            });
        }

        tbody.appendChild(tr);
    });

    // Update summary stat card for pending GPA defects
    const pendingCount = state.gpaDefects.filter(d => d.status !== "resolu").length;
    const statGpaPending = document.getElementById("stat-gpa-pending");
    if (statGpaPending) {
        statGpaPending.textContent = pendingCount;
    }
}

function resolveGpaDefect(id) {
    const defect = state.gpaDefects.find(d => d.id === id);
    if(defect) {
        defect.status = "resolu";
        state.saveAll();
        renderGpaTable();
        addRecentActivity(`Désordre GPA ${id} levé (travaux de reprise conformes).`);
    }
}

function formatDateString(str) {
    if(!str) return "-";
    const parts = str.split("-");
    if(parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return str;
}

function isOverdue(dateStr) {
    const today = new Date();
    today.setHours(0,0,0,0);
    const deadline = new Date(dateStr);
    return deadline < today;
}

// ==========================================================================
// FLUX D'ACTIVITÉS RÉCENTES (SHARED SERVICE)
// ==========================================================================
function addRecentActivity(text) {
    const list = document.getElementById("recent-activities-list");
    if(!list) return;

    const li = document.createElement("li");
    li.innerHTML = `
        <span class="time">A l'instant</span>
        <p>${text}</p>
    `;
    list.insertBefore(li, list.firstChild);

    // Limit list to last 5 entries
    while(list.children.length > 5) {
        list.removeChild(list.lastChild);
    }
}

// ==========================================================================
// WINDOW ONLOAD APP BOOTSTRAP
// ==========================================================================
window.addEventListener("DOMContentLoaded", () => {
    // 1. Navigation
    initNavigation();
    
    // 2. BIM Viewer
    // Wait brief moment so container is rendered with actual width dimensions
    setTimeout(() => {
        initBimViewer();
        initPdfViewer();
        initBillingModule();
        initSiteJournalModule();
    }, 100);
});
