// Molecular Canvas Animation
const molecularCanvas = document.getElementById('molecularCanvas');
const molecularCtx = molecularCanvas.getContext('2d');

// Recipe Canvas Animation
const recipeCanvas = document.getElementById('recipeCanvas');
const recipeCtx = recipeCanvas.getContext('2d');

// Set canvas dimensions
function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

resizeCanvas(molecularCanvas);
resizeCanvas(recipeCanvas);

window.addEventListener('resize', () => {
    resizeCanvas(molecularCanvas);
    resizeCanvas(recipeCanvas);
});

// Molecular Structure Animation
class Atom {
    constructor(x, y, radius, color, speed = 0) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.speed = speed;
        this.angle = Math.random() * Math.PI * 2;
        this.orbitRadius = 0;
        this.centerX = x;
        this.centerY = y;
    }

    update() {
        if (this.orbitRadius > 0) {
            this.angle += this.speed;
            this.x = this.centerX + Math.cos(this.angle) * this.orbitRadius;
            this.y = this.centerY + Math.sin(this.angle) * this.orbitRadius;
        }
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Add glow effect
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();
    }
}

class Bond {
    constructor(atom1, atom2, color = '#BDBDBD') {
        this.atom1 = atom1;
        this.atom2 = atom2;
        this.color = color;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.moveTo(this.atom1.x, this.atom1.y);
        ctx.lineTo(this.atom2.x, this.atom2.y);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Create molecular structure
const centerX = molecularCanvas.width / 2;
const centerY = molecularCanvas.height / 2;
const centralAtom = new Atom(centerX, centerY, 15, '#0D47A1');

const atoms = [centralAtom];
const bonds = [];

// Create orbiting atoms
const numOrbits = 6;
const orbitRadius = 120;
for (let i = 0; i < numOrbits; i++) {
    const angle = (i / numOrbits) * Math.PI * 2;
    const x = centerX + Math.cos(angle) * orbitRadius;
    const y = centerY + Math.sin(angle) * orbitRadius;
    const atom = new Atom(x, y, 10, '#FF5252', 0.02);
    atom.orbitRadius = orbitRadius;
    atom.centerX = centerX;
    atom.centerY = centerY;
    atom.angle = angle;
    atoms.push(atom);
    bonds.push(new Bond(centralAtom, atom));
}

// Animate molecular structure
function animateMolecular() {
    molecularCtx.clearRect(0, 0, molecularCanvas.width, molecularCanvas.height);
    
    // Update atoms
    atoms.forEach(atom => atom.update());
    
    // Draw bonds
    bonds.forEach(bond => bond.draw(molecularCtx));
    
    // Draw atoms
    atoms.forEach(atom => atom.draw(molecularCtx));
    
    requestAnimationFrame(animateMolecular);
}

animateMolecular();

// Temperature and Pressure Controls
const tempControl = document.getElementById('tempControl');
const pressureControl = document.getElementById('pressureControl');
const tempValue = document.getElementById('tempValue');
const pressureValue = document.getElementById('pressureValue');

tempControl.addEventListener('input', (e) => {
    const temp = e.target.value;
    tempValue.textContent = `${temp}°C`;
    
    // Update animation speed based on temperature
    const speedMultiplier = 1 + (temp / 100) * 2;
    atoms.forEach((atom, index) => {
        if (index > 0) {
            atom.speed = 0.02 * speedMultiplier;
        }
    });
    
    // Change color based on temperature
    const heatIntensity = temp / 100;
    atoms.forEach((atom, index) => {
        if (index > 0) {
            const red = Math.min(255, 82 + heatIntensity * 173);
            const green = Math.min(255, 52 - heatIntensity * 52);
            const blue = Math.min(255, 82 - heatIntensity * 82);
            atom.color = `rgb(${red}, ${green}, ${blue})`;
        }
    });
});

pressureControl.addEventListener('input', (e) => {
    const pressure = parseFloat(e.target.value);
    pressureValue.textContent = `${pressure.toFixed(1)} atm`;
    
    // Update orbit radius based on pressure
    const radiusMultiplier = 0.5 + (pressure - 0.5) * 1.5;
    atoms.forEach((atom, index) => {
        if (index > 0) {
            atom.orbitRadius = orbitRadius * radiusMultiplier;
        }
    });
});

// Recipe Visualizer Animation
class RecipeParticle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = Math.random() * 5 + 3;
        this.color = color;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.vx *= 0.99;
        this.vy *= 0.99;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

let recipeParticles = [];
let currentStep = 1;

function animateRecipe() {
    recipeCtx.clearRect(0, 0, recipeCanvas.width, recipeCanvas.height);
    
    // Draw background grid
    recipeCtx.strokeStyle = '#E0E0E0';
    recipeCtx.lineWidth = 1;
    const gridSize = 20;
    for (let x = 0; x < recipeCanvas.width; x += gridSize) {
        recipeCtx.beginPath();
        recipeCtx.moveTo(x, 0);
        recipeCtx.lineTo(x, recipeCanvas.height);
        recipeCtx.stroke();
    }
    for (let y = 0; y < recipeCanvas.height; y += gridSize) {
        recipeCtx.beginPath();
        recipeCtx.moveTo(0, y);
        recipeCtx.lineTo(recipeCanvas.width, y);
        recipeCtx.stroke();
    }
    
    // Update and draw particles
    recipeParticles = recipeParticles.filter(particle => {
        particle.update();
        particle.draw(recipeCtx);
        return !particle.isDead();
    });
    
    // Add new particles based on current step
    if (Math.random() < 0.3) {
        const colors = ['#0D47A1', '#FF5252', '#BDBDBD'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        recipeParticles.push(new RecipeParticle(
            Math.random() * recipeCanvas.width,
            Math.random() * recipeCanvas.height,
            color
        ));
    }
    
    // Draw molecular structures based on step
    drawRecipeStep(recipeCtx, currentStep);
    
    requestAnimationFrame(animateRecipe);
}

function drawRecipeStep(ctx, step) {
    const centerX = recipeCanvas.width / 2;
    const centerY = recipeCanvas.height / 2;
    
    ctx.save();
    
    switch(step) {
        case 1: // Initial State
            drawSimpleMolecule(ctx, centerX, centerY, 50, '#BDBDBD', 3);
            break;
        case 2: // Heating Phase
            drawSimpleMolecule(ctx, centerX, centerY, 60, '#FF5252', 4);
            break;
        case 3: // Reaction
            drawComplexMolecule(ctx, centerX, centerY, 80, '#FF5252', 6);
            break;
        case 4: // Optimization
            drawOptimizedMolecule(ctx, centerX, centerY, 70, '#0D47A1', 5);
            break;
        case 5: // Completion
            drawPerfectMolecule(ctx, centerX, centerY, 60, '#0D47A1', 4);
            break;
    }
    
    ctx.restore();
}

function drawSimpleMolecule(ctx, x, y, radius, color, numAtoms) {
    const centralAtom = { x, y, radius: 12 };
    ctx.beginPath();
    ctx.arc(centralAtom.x, centralAtom.y, centralAtom.radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    
    for (let i = 0; i < numAtoms; i++) {
        const angle = (i / numAtoms) * Math.PI * 2;
        const atomX = x + Math.cos(angle) * radius;
        const atomY = y + Math.sin(angle) * radius;
        
        ctx.beginPath();
        ctx.moveTo(centralAtom.x, centralAtom.y);
        ctx.lineTo(atomX, atomY);
        ctx.strokeStyle = '#BDBDBD';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(atomX, atomY, 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
    }
}

function drawComplexMolecule(ctx, x, y, radius, color, numAtoms) {
    drawSimpleMolecule(ctx, x, y, radius, color, numAtoms);
    
    // Add more connections
    for (let i = 0; i < numAtoms; i++) {
        const angle1 = (i / numAtoms) * Math.PI * 2;
        const angle2 = ((i + 1) / numAtoms) * Math.PI * 2;
        const x1 = x + Math.cos(angle1) * radius;
        const y1 = y + Math.sin(angle1) * radius;
        const x2 = x + Math.cos(angle2) * radius;
        const y2 = y + Math.sin(angle2) * radius;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#FF5252';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
}

function drawOptimizedMolecule(ctx, x, y, radius, color, numAtoms) {
    drawComplexMolecule(ctx, x, y, radius, color, numAtoms);
    
    // Add glow effect
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    gradient.addColorStop(0, 'rgba(13, 71, 161, 0.3)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, recipeCanvas.width, recipeCanvas.height);
}

function drawPerfectMolecule(ctx, x, y, radius, color, numAtoms) {
    drawOptimizedMolecule(ctx, x, y, radius, color, numAtoms);
    
    // Add perfect symmetry indicator
    ctx.strokeStyle = '#0D47A1';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(x, y, radius + 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Step navigation
const steps = document.querySelectorAll('.step');
steps.forEach((step, index) => {
    step.addEventListener('click', () => {
        steps.forEach(s => s.classList.remove('active'));
        step.classList.add('active');
        currentStep = index + 1;
    });
});

// Start recipe animation
animateRecipe();

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

