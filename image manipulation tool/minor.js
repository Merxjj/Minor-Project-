const inpFile = document.querySelector('.inp-file')
const chooseImage = document.querySelector('.choose-image')
const previewImage = document.querySelector('.preview-image img')
const container = document.querySelector('.container')
const filterName = document.querySelector('.slider p.name')
const inpRange = document.querySelector('input[type="range"]')
const filterValue = document.querySelector('.slider p.value')
let selectedFilter = document.querySelector('.filter .active')
const rotateButtons = document.querySelectorAll('.rotate button')
const resetImage = document.querySelector('.reset-image')
const saveImage = document.querySelector('.save-image')
const filterOptions = document.querySelectorAll('.filter button')
const filterButtons = document.querySelectorAll('.filter button');
const cropBtn = document.querySelector('.crop-btn');
const undoBtn = document.querySelector('.undo-btn');
const redoBtn = document.querySelector('.redo-btn');

let brightness = 100
let contrast = 100
let blurs = 0
let grayscale = 0
let saturate = 100
let opacity = 100
let rotate = 0; 
let vertical = 1
let horizontal = 1

let isCropping = false;
let cropArea = document.querySelector('.crop-area');
let cropOverlay = document.querySelector('.crop-overlay');
let doneCropBtn = document.querySelector('.done-crop');
let aspectRatioButtons = document.querySelectorAll('.aspect-ratio-options button');
let currentAspectRatio = 'free';
let startX, startY, startWidth, startHeight;
let originalImageSrc = null;
let isDragging = false;
let isResizing = false;

// History stack for undo/redo
let history = [];
let currentHistoryIndex = -1;
const maxHistoryLength = 20;

// Disable crop button initially
cropBtn.disabled = true;
cropBtn.style.opacity = "0.5";
cropBtn.style.cursor = "not-allowed";

// Function to disable all buttons
function disableAllButtons() {
    filterButtons.forEach(button => {
        button.disabled = true;
        button.style.opacity = "0.5";
        button.style.cursor = "not-allowed";
    });
    rotateButtons.forEach(button => {
        button.disabled = true;
        button.style.opacity = "0.5";
        button.style.cursor = "not-allowed";
    });
    saveImage.disabled = true;
    saveImage.style.opacity = "0.5";
    saveImage.style.cursor = "not-allowed";
    resetImage.disabled = true;
    resetImage.style.opacity = "0.5";
    resetImage.style.cursor = "not-allowed";
    cropBtn.disabled = true;
    cropBtn.style.opacity = "0.5";
    cropBtn.style.cursor = "not-allowed";
}

// Function to enable all buttons
function enableAllButtons() {
    filterButtons.forEach(button => {
        button.disabled = false;
        button.style.opacity = "1";
        button.style.cursor = "pointer";
    });
    rotateButtons.forEach(button => {
        button.disabled = false;
        button.style.opacity = "1";
        button.style.cursor = "pointer";
    });
    saveImage.disabled = false;
    saveImage.style.opacity = "1";
    saveImage.style.cursor = "pointer";
    resetImage.disabled = false;
    resetImage.style.opacity = "1";
    resetImage.style.cursor = "pointer";
    cropBtn.disabled = false;
    cropBtn.style.opacity = "1";
    cropBtn.style.cursor = "pointer";
}

// Disable all buttons initially
disableAllButtons();

// Function to save current state to history
function saveToHistory() {
    // Remove any future states if we're not at the end of the history
    if (currentHistoryIndex < history.length - 1) {
        history = history.slice(0, currentHistoryIndex + 1);
    }
    
    // Create a new state
    const newState = {
        src: previewImage.src,
        brightness,
        contrast,
        blurs,
        grayscale,
        saturate,
        opacity,
        rotate,
        vertical,
        horizontal
    };
    
    // Add to history
    history.push(newState);
    currentHistoryIndex = history.length - 1;
    
    // Limit history length
    if (history.length > maxHistoryLength) {
        history.shift();
        currentHistoryIndex--;
    }
    
    // Update button states
    updateUndoRedoButtons();
}

// Function to update undo/redo button states
function updateUndoRedoButtons() {
    undoBtn.disabled = currentHistoryIndex <= 0;
    redoBtn.disabled = currentHistoryIndex >= history.length - 1;
}

// Function to restore state from history
function restoreState(state) {
    previewImage.src = state.src;
    brightness = state.brightness;
    contrast = state.contrast;
    blurs = state.blurs;
    grayscale = state.grayscale;
    saturate = state.saturate;
    opacity = state.opacity;
    rotate = state.rotate;
    vertical = state.vertical;
    horizontal = state.horizontal;
    
    // Update UI
    filterOptions[0].click();
    inpRange.value = brightness;
    filterValue.innerText = brightness + "%";
    applyFilteronImg();
}

// Modify the inpFile change event listener to save initial state
inpFile.addEventListener("change", function(){
    if(this.files[0]){
        const file = this.files[0];
        previewImage.src = URL.createObjectURL(file);
        // Store the original image source
        originalImageSrc = previewImage.src;
        container.classList.remove("disable");
        enableAllButtons();
        
        // Save initial state
        saveToHistory();
    }
});

// Reset button states when resetting image
resetImage.addEventListener("click", function(){
    if (originalImageSrc) {
        // Restore the original image
        previewImage.src = originalImageSrc;
    }
    
    // Reset all filter values
    brightness = 100;
    contrast = 100;
    blurs = 0;
    grayscale = 0;
    saturate = 100;
    opacity = 100;
    rotate = 0;
    vertical = 1;
    horizontal = 1;
    
    // Reset UI elements
    filterOptions[0].click();
    inpRange.value = brightness;
    filterValue.innerText = brightness + "%";
    applyFilteronImg();
    
    // Hide crop overlay if visible
    if (cropOverlay.style.display === "block") {
        cropOverlay.style.display = "none";
        cropBtn.style.display = "block";
    }
    
    // Keep buttons enabled
    enableAllButtons();
});

// Modify the inpRange change event listener to save state after changes
inpRange.addEventListener('input', function(){ 
    filterValue.innerText = inpRange.value + "%"
    selectedFilter = document.querySelector('.filter .active')
    if(selectedFilter.id == 'brightness'){
        brightness = inpRange.value 
    }
    else if(selectedFilter.id == 'contrast'){
        contrast = inpRange.value 
    }
    else if(selectedFilter.id == 'blurs'){
        blurs = inpRange.value 
    }
    else if(selectedFilter.id == 'grayscale'){
        grayscale = inpRange.value   
    }
    else if(selectedFilter.id == 'saturate'){
        saturate = inpRange.value  
    }
    else if(selectedFilter.id == 'opacity'){
        opacity = (inpRange.value)
    }

    applyFilteronImg();
});

// Add a separate change event listener to save state only when slider is released
inpRange.addEventListener('change', function() {
    saveToHistory();
});

// Modify rotate buttons to save state after rotation
rotateButtons.forEach(function(option){
    option.addEventListener('click',function(){
        if(option.id=='left'){ 
            rotate -= 90
        }
        else if(option.id=='right'){ 
            rotate += 90
        }
        else if(option.id=='vertical'){ 
            vertical = vertical == 1 ? -1 : 1
        }
        else if(option.id=='horizontal'){ 
            horizontal = horizontal == 1 ? -1 : 1
        }
        applyFilteronImg();
        saveToHistory();
    })
});

function applyFilteronImg(){
   
  
    previewImage.style.transform = `rotate(${rotate}deg) scale(${vertical},${horizontal})`
    previewImage.style.filter = `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%) saturate(${saturate}%) opacity(${opacity}%) blur(${blurs}px)`;   
    
}

filterOptions.forEach(function(option){
    option.addEventListener('click',function(){
        document.querySelector('.filter .active').classList.remove('active')
        option.classList.add('active')
        filterName.innerText = option.innerText
        inpRange.max = 200;
        if(option.id === 'brightness'){
             inpRange.value  = brightness
             filterValue.innerText = brightness + "%"
        }
        else if(option.id === 'contrast'){
                inpRange.value  = contrast
                filterValue.innerText = contrast + "%"
        }
        else if(option.id === 'blurs'){
                inpRange.max = 10;
                inpRange.value  = blurs
                filterValue.innerText = blurs  
        }
        else if(option.id === 'grayscale'){
            inpRange.max = 100;
            inpRange.value  = grayscale
            filterValue.innerText = grayscale + "%"
        }
        else if(option.id === 'saturate'){
            inpRange.value  = saturate
            filterValue.innerText = saturate + "%"
        }
        else if(option.id === 'opacity'){
            inpRange.max = 100;
            inpRange.value  = opacity
            filterValue.innerText = opacity + "%"
        }
    })
})
 
function loadImg(){
        file = inpFile.files[0]
        if(file){
            previewImage.src =   URL.createObjectURL(file)
        }
        container.classList.remove('disable') 
}

inpFile.addEventListener('change',loadImg) 

chooseImage.addEventListener('click',function(){ 
    inpFile.click()
})

// Crop button click handler
cropBtn.addEventListener('click', function() {
    if (!previewImage.src) return;
    
    // Show crop overlay and area
    cropOverlay.style.display = 'block';
    cropBtn.style.display = 'none';
    
    // Initialize crop area position and size
    const imgRect = previewImage.getBoundingClientRect();
    const cropSize = Math.min(imgRect.width, imgRect.height) * 0.5;
    
    // Set initial crop area properties
    cropArea.style.width = cropSize + 'px';
    cropArea.style.height = cropSize + 'px';
    cropArea.style.left = (imgRect.width - cropSize) / 2 + 'px';
    cropArea.style.top = (imgRect.height - cropSize) / 2 + 'px';
    
    // Add resize handle if it doesn't exist
    if (!cropArea.querySelector('.resize-handle')) {
        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        cropArea.appendChild(resizeHandle);
    }
});

// Make crop area draggable
cropArea.addEventListener('mousedown', function(e) {
    if (e.target.classList.contains('resize-handle')) {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = cropArea.offsetWidth;
        startHeight = cropArea.offsetHeight;
    } else {
        isDragging = true;
        const rect = cropArea.getBoundingClientRect();
        startX = e.clientX - rect.left;
        startY = e.clientY - rect.top;
    }
    e.preventDefault();
});

document.addEventListener('mousemove', function(e) {
    if (!isDragging && !isResizing) return;
    
    const imgRect = previewImage.getBoundingClientRect();
    const cropRect = cropArea.getBoundingClientRect();
    
    if (isResizing) {
        const newWidth = Math.max(50, startWidth + (e.clientX - startX));
        const newHeight = Math.max(50, startHeight + (e.clientY - startY));
        
        cropArea.style.width = Math.min(newWidth, imgRect.width - cropArea.offsetLeft) + 'px';
        cropArea.style.height = Math.min(newHeight, imgRect.height - cropArea.offsetTop) + 'px';
    } else if (isDragging) {
        // Calculate new position relative to the image
        const newLeft = e.clientX - startX - imgRect.left;
        const newTop = e.clientY - startY - imgRect.top;
        
        // Constrain to image boundaries
        const maxLeft = imgRect.width - cropRect.width;
        const maxTop = imgRect.height - cropRect.height;
        
        cropArea.style.left = Math.max(0, Math.min(newLeft, maxLeft)) + 'px';
        cropArea.style.top = Math.max(0, Math.min(newTop, maxTop)) + 'px';
    }
});

document.addEventListener('mouseup', function() {
    isDragging = false;
    isResizing = false;
});

// Modify the done crop button to save state after cropping
doneCropBtn.addEventListener('click', function() {
    const img = previewImage;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const cropRect = cropArea.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    
    // Calculate the crop coordinates relative to the image
    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;
    
    const cropX = (cropRect.left - imgRect.left) * scaleX;
    const cropY = (cropRect.top - imgRect.top) * scaleY;
    const cropWidth = cropRect.width * scaleX;
    const cropHeight = cropRect.height * scaleY;
    
    // Set canvas dimensions to match crop area
    canvas.width = cropWidth;
    canvas.height = cropHeight;
    
    // Draw the cropped portion
    ctx.drawImage(
        img,
        cropX, cropY, cropWidth, cropHeight,
        0, 0, cropWidth, cropHeight
    );
    
    // Update the image with cropped version
    img.src = canvas.toDataURL();
    
    // Hide crop overlay and show crop button
    cropOverlay.style.display = 'none';
    cropBtn.style.display = 'block';
    
    // Remove resize handle
    const resizeHandle = cropArea.querySelector('.resize-handle');
    if (resizeHandle) {
        resizeHandle.remove();
    }
    
    // Save state after cropping
    saveToHistory();
});

// Aspect ratio selection
aspectRatioButtons.forEach(button => {
    button.addEventListener('click', function() {
        currentAspectRatio = this.dataset.ratio;
        updateCropAreaAspectRatio();
    });
});

function updateCropAreaAspectRatio() {
    const cropRect = cropArea.getBoundingClientRect();
    let newWidth = cropRect.width;
    let newHeight = cropRect.height;

    switch(currentAspectRatio) {
        case '1:1':
            newHeight = newWidth;
            break;
        case '4:3':
            newHeight = (newWidth * 3) / 4;
            break;
        case '16:9':
            newHeight = (newWidth * 9) / 16;
            break;
    }

    cropArea.style.height = newHeight + 'px';
}

saveImage.addEventListener('click', function() {
    if (!previewImage.src) return;
    
    // Create a canvas element
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to match the image
    canvas.width = previewImage.naturalWidth;
    canvas.height = previewImage.naturalHeight;
    
    // Apply the current transformations to the context
    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.rotate(rotate * Math.PI / 180);
    ctx.scale(vertical, horizontal);
    ctx.translate(-canvas.width/2, -canvas.height/2);
    
    // Draw the image
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%) saturate(${saturate}%) opacity(${opacity}%) blur(${blurs}px)`;
    ctx.drawImage(previewImage, 0, 0);
    
    // Create a download link
    const link = document.createElement('a');
    link.download = 'edited-image.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Undo button click handler
undoBtn.addEventListener('click', function() {
    if (currentHistoryIndex > 0) {
        currentHistoryIndex--;
        restoreState(history[currentHistoryIndex]);
        updateUndoRedoButtons();
    }
});

// Redo button click handler
redoBtn.addEventListener('click', function() {
    if (currentHistoryIndex < history.length - 1) {
        currentHistoryIndex++;
        restoreState(history[currentHistoryIndex]);
        updateUndoRedoButtons();
    }
});

// Initialize undo/redo buttons
updateUndoRedoButtons();


