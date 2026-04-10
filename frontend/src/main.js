import './style.css'

// Theme Toggle Logic
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

themeToggle.addEventListener('click', () => {
    const currentTheme = htmlEl.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', newTheme);
    themeToggle.innerText = newTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
});

// Palette Definitions
const palettes = {
    'catppuccin': ['#1e1e2e', '#11111b', '#181825', '#cdd6f4', '#74c7ec', '#89b4fa', '#b4befe', '#cba6f7', '#f2cdcd', '#f5e0dc', '#fab387', '#a6e3a1', '#f9e2af', '#f38ba8'],
    'dracula': ['#282a36', '#44475a', '#6272a4', '#f8f8f2', '#8be9fd', '#50fa7b', '#ffb86c', '#ff79c6', '#bd93f9', '#ff5555', '#1a1b26', '#363849', '#4a4d66', '#7888b4', '#bdc3c7', '#95a5a6', '#6c8ea8', '#9aafc4'],
    'gray1bit': ['#000000', '#ffffff'],
    'gray2bits': ['#000000', '#555555', '#aaaaaa', '#ffffff'],
    'gray4shades': ['#000000', '#636363', '#a0a0a0', '#ffffff'],
    'gruvbox': ['#282828', '#3c3836', '#504945', '#665c54', '#7c6f64', '#ebdbb2', '#fbf1c7', '#cc241d', '#98971a', '#d79921', '#458588', '#b16286', '#689d6a', '#fabd2f', '#83a598', '#d3869b', '#8ec07c', '#928374', '#a89984', '#bdae93'],
    'icecreamgb': ['#7c3f58', '#eb6b6f', '#f9a875', '#fff6d3'],
    'kanagawa': ['#1F1F28', '#2A2A37', '#363646', '#54546D', '#DCD7BA', '#C8C093', '#E82424', '#FF9E3B', '#6A9589', '#7E9CD8', '#957FB8', '#7AA89F', '#16161D', '#43434C', '#717C7C', '#9CABCA'],
    'kirokazegb': ['#332c50', '#46878f', '#94e344', '#e2f3e4'],
    'monokai': ['#272822', '#3e3d32', '#75715e', '#f8f8f2', '#f92672', '#a6e22e', '#fd971f', '#66d9ef', '#ae81ff', '#e6db74', '#1a1a17', '#49483e', '#90908a', '#cfcfc2'],
    'nord': ['#2E3440', '#3B4252', '#434C5E', '#4C566A', '#D8DEE9', '#E5E9F0', '#ECEFF4', '#8FBCBB', '#88C0D0', '#81A1C1', '#5E81AC', '#BF616A', '#D08770', '#EBCB8B', '#A3BE8C', '#B48EAD']
};

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function colorDistanceRedmean(r1, g1, b1, r2, g2, b2) {
    const rmean = (r1 + r2) / 2;
    const r = r1 - r2;
    const g = g1 - g2;
    const b = b1 - b2;
    return Math.sqrt((((512 + rmean) * r * r) >> 8) + 4 * g * g + (((767 - rmean) * b * b) >> 8));
}

function findNearestColor(r, g, b, paletteRgb) {
    let minDistance = Infinity;
    let nearest = paletteRgb[0];
    for (let i = 0; i < paletteRgb.length; i++) {
        let color = paletteRgb[i];
        let dist = colorDistanceRedmean(r, g, b, color.r, color.g, color.b);
        if (dist < minDistance) {
            minDistance = dist;
            nearest = color;
        }
    }
    return nearest;
}

const clamp = (val) => Math.max(0, Math.min(255, val));

// Custom Dropdown Logic
let currentPalette = 'dracula';
const selectSelected = document.getElementById('selectSelected');
const selectItems = document.getElementById('selectItems');
const customSelectWrapper = document.getElementById('customSelect');

selectSelected.addEventListener('click', function(e) {
    e.stopPropagation();
    selectItems.classList.toggle('select-hide');
    this.classList.toggle('select-arrow-active'); // Flattens bottom corners
});

const items = selectItems.getElementsByTagName('div');
for (let i = 0; i < items.length; i++) {
    items[i].addEventListener('click', function(e) {
        selectSelected.innerText = this.innerText;
        currentPalette = this.getAttribute('data-value');
        selectItems.classList.add('select-hide');
        selectSelected.classList.remove('select-arrow-active'); // Restores rounded corners
    });
}

document.addEventListener('click', function(e) {
    if (!customSelectWrapper.contains(e.target)) {
        selectItems.classList.add('select-hide');
        selectSelected.classList.remove('select-arrow-active'); // Restores rounded corners
    }
});

// DOM Elements & State
const imageUpload = document.getElementById('imageUpload');
const fileLabel = document.getElementById('fileLabel');
const processBtn = document.getElementById('processBtn');
const previewImage = document.getElementById('previewImage');
const resultImage = document.getElementById('resultImage');
const downloadContainer = document.getElementById('downloadContainer');
const statusText = document.getElementById('status');
const processCanvas = document.getElementById('processCanvas');

let uploadedFile = null;
let originalFileName = "image"; 

// Modal Elements
const downloadModal = document.getElementById('downloadModal');
const closeModalBtn = document.getElementById('closeModalBtn');

closeModalBtn.addEventListener('click', () => {
    downloadModal.classList.remove('show');
    setTimeout(() => downloadModal.style.display = 'none', 300);
});

imageUpload.addEventListener('change', function(e) {
    if (e.target.files[0]) {
        uploadedFile = e.target.files[0];
        
        // Strip the file extension to grab the base name safely
        const lastDotIndex = uploadedFile.name.lastIndexOf('.');
        originalFileName = lastDotIndex !== -1 ? uploadedFile.name.substring(0, lastDotIndex) : uploadedFile.name;
        
        fileLabel.innerText = "Selected: " + uploadedFile.name;
        fileLabel.style.borderColor = "var(--accent)";
        fileLabel.style.color = "var(--text-main)";
        fileLabel.style.background = "var(--glass-bg)";

        previewImage.src = URL.createObjectURL(uploadedFile);
        previewImage.style.display = 'block';
        processBtn.disabled = false;

        resultImage.style.display = 'none';
        downloadContainer.style.display = 'none';
    }
});

processBtn.addEventListener('click', function() {
    if (!uploadedFile) return;

    statusText.innerText = "Processing Image...";
    processBtn.disabled = true;

    // Timeout allows UI to update before heavy processing
    setTimeout(() => {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                processImageOnCanvas(img);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(uploadedFile);
    }, 50);
});

function processImageOnCanvas(img) {
    const ctx = processCanvas.getContext('2d', { willReadFrequently: true });
    processCanvas.width = img.width;
    processCanvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, processCanvas.width, processCanvas.height);
    const data = imageData.data;
    const width = processCanvas.width;
    const height = processCanvas.height;

    // Pulling value from our custom dropdown state
    const selectedPalette = palettes[currentPalette] || palettes['dracula'];
    const paletteRgb = selectedPalette.map(hexToRgb);

    const buffer = new Float32Array(data);
    const errorMultiplier = 0.85; 

    // Floyd-Steinberg Dithering Loop
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;

            const oldR = buffer[idx + 0];
            const oldG = buffer[idx + 1];
            const oldB = buffer[idx + 2];

            const cR = clamp(oldR);
            const cG = clamp(oldG);
            const cB = clamp(oldB);

            const nearest = findNearestColor(cR, cG, cB, paletteRgb);

            data[idx + 0] = nearest.r;
            data[idx + 1] = nearest.g;
            data[idx + 2] = nearest.b;

            const errR = (oldR - nearest.r) * errorMultiplier;
            const errG = (oldG - nearest.g) * errorMultiplier;
            const errB = (oldB - nearest.b) * errorMultiplier;

            if (x + 1 < width) {
                const idx1 = (y * width + (x + 1)) * 4;
                buffer[idx1 + 0] += errR * 7 / 16;
                buffer[idx1 + 1] += errG * 7 / 16;
                buffer[idx1 + 2] += errB * 7 / 16;
            }
            if (x > 0 && y + 1 < height) {
                const idx2 = ((y + 1) * width + (x - 1)) * 4;
                buffer[idx2 + 0] += errR * 3 / 16;
                buffer[idx2 + 1] += errG * 3 / 16;
                buffer[idx2 + 2] += errB * 3 / 16;
            }
            if (y + 1 < height) {
                const idx3 = ((y + 1) * width + x) * 4;
                buffer[idx3 + 0] += errR * 5 / 16;
                buffer[idx3 + 1] += errG * 5 / 16;
                buffer[idx3 + 2] += errB * 5 / 16;
            }
            if (x + 1 < width && y + 1 < height) {
                const idx4 = ((y + 1) * width + (x + 1)) * 4;
                buffer[idx4 + 0] += errR * 1 / 16;
                buffer[idx4 + 1] += errG * 1 / 16;
                buffer[idx4 + 2] += errB * 1 / 16;
            }
        }
    }

    ctx.putImageData(imageData, 0, 0);

    const resultUrl = processCanvas.toDataURL("image/png");
    resultImage.src = resultUrl;
    resultImage.style.display = 'block';

    downloadContainer.innerHTML = '';
    
    // Create a standard button instead of an anchor tag
    const downloadBtn = document.createElement('button');
    const defaultFilename = `${originalFileName}-${currentPalette}.png`;
    downloadBtn.innerText = "Download Result";
    downloadBtn.className = "download-btn";

    // Trigger the native OS save dialog via Go backend
    downloadBtn.addEventListener('click', () => {
        // Strip the data URL prefix so Go just gets the raw Base64 string
        const base64Data = resultUrl.split(',')[1];
        
        // Ensure the Wails bindings are ready
        if (window.go && window.go.main && window.go.main.App && window.go.main.App.SaveImage) {
            window.go.main.App.SaveImage(base64Data, defaultFilename)
                .then((filepath) => {
                    // If filepath is returned, the save was successful
                    if (filepath) {
                        downloadModal.style.display = 'flex';
                        setTimeout(() => downloadModal.classList.add('show'), 10);
                    }
                    // If filepath is empty, the user just clicked "Cancel" on the dialog
                })
                .catch((err) => {
                    console.error("Error saving file:", err);
                    alert("There was an error saving the image.");
                });
        } else {
            console.error("Wails Go bindings not found. Make sure the app is running via 'wails dev' or compiled.");
        }
    });

    downloadContainer.appendChild(downloadBtn);
    downloadContainer.style.display = 'block';

    statusText.innerText = "Done!";
    processBtn.disabled = false;
}