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

// Enable buttons when image is loaded
inpFile.addEventListener("change", function(){
    if(this.files[0]){
        const file = this.files[0];
        previewImage.src = URL.createObjectURL(file);
        // Store the original image source
        originalImageSrc = previewImage.src;
        container.classList.remove("disable");
        enableAllButtons();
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
        applyFilteronImg()
    })
 
   
})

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

inpRange.addEventListener('change',function(){ 
    filterValue.innerText = inpRange.value + "%"
    selectedFilter = document.querySelector('.filter .active')
    if(selectedFilter.id == 'brightness'){
        brightness = inpRange.value 
       
    }
    else if(selectedFilter.id == 'contrast'){
        contrast = inpRange.value 
    }
    else  if(selectedFilter.id == 'blurs'){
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

    console.log(selectedFilter.id)
    applyFilteronImg()
})

// Crop button click handler
cropBtn.addEventListener('click', function() {
    if (!previewImage.src) return;
    
    // Show crop overlay and area
    cropOverlay.style.display = 'block';
    cropBtn.style.display = 'none';
    
    // Initialize crop area position
    const imgRect = previewImage.getBoundingClientRect();
    const cropRect = cropArea.getBoundingClientRect();
    
    // Center the crop area
    cropArea.style.left = (imgRect.width - cropRect.width) / 2 + 'px';
    cropArea.style.top = (imgRect.height - cropRect.height) / 2 + 'px';
});

// Make crop area draggable
cropArea.addEventListener('mousedown', function(e) {
    if (cropOverlay.style.display !== 'block') return;
    
    isDragging = true;
    const cropRect = cropArea.getBoundingClientRect();
    startX = e.clientX - cropRect.left;
    startY = e.clientY - cropRect.top;
    
    e.preventDefault();
});

document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;
    
    const img = previewImage;
    const imgRect = img.getBoundingClientRect();
    const cropRect = cropArea.getBoundingClientRect();
    
    let newLeft = e.clientX - startX;
    let newTop = e.clientY - startY;
    
    // Constrain to image boundaries
    newLeft = Math.max(0, Math.min(newLeft, imgRect.width - cropRect.width));
    newTop = Math.max(0, Math.min(newTop, imgRect.height - cropRect.height));
    
    cropArea.style.left = newLeft + 'px';
    cropArea.style.top = newTop + 'px';
});

document.addEventListener('mouseup', function() {
    isDragging = false;
});

// Done button click handler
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


