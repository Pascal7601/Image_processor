
// WB-03: Image Loading and Export
// Student project: Image Processing Workbench

let originalImage = null;
let workingImage = null;

// Maximum allowed image size: 10 MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Create an independent copy of an image buffer
function copyImage(image) {
    return {
        width: image.width,
        height: image.height,
        data: new Uint8ClampedArray(image.data)
    };
}

// 1. LOAD, VALIDATE AND DECODE IMAGE
export async function loadImage(file) {

    if (!file) {
        throw new Error("Please select an image.");
    }

    // Accept PNG and JPEG only
    if (!["image/png", "image/jpeg"].includes(file.type)) {
        throw new Error("Only PNG and JPEG images are allowed.");
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Image size must not exceed 10 MB.");
    }

    let bitmap;

    try {
        // Decode selected image
        bitmap = await createImageBitmap(file);

        // Resize large images proportionally
        const scale = Math.min(
            1,
            2048 / Math.max(bitmap.width, bitmap.height)
        );

        const width = Math.max(
            1, Math.round(bitmap.width * scale)
        );

        const height = Math.max(
            1, Math.round(bitmap.height * scale)
        );

        // Draw image on canvas
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d", {
            willReadFrequently: true
        });

        if (!ctx) {
            throw new Error("Canvas is not supported.");
        }

        ctx.drawImage(bitmap, 0, 0, width, height);

        // Extract pixel information
        const imageData = ctx.getImageData(
            0, 0, width, height
        );

        // Preserve original image
        originalImage = {
            width: width,
            height: height,
            data: new Uint8ClampedArray(imageData.data)
        };

        // Create separate working copy
        workingImage = copyImage(originalImage);

        return getWorkingImage();

    } catch (error) {
        originalImage = null;
        workingImage = null;

        throw new Error(
            "Unable to load image: " + error.message
        );

    } finally {
        if (bitmap) {
            bitmap.close();
        }
    }
}

// 2. GET ORIGINAL IMAGE
export function getOriginalImage() {
    if (!originalImage) {
        throw new Error("No original image loaded.");
    }

    return copyImage(originalImage);
}

// 3. GET WORKING IMAGE
export function getWorkingImage() {
    if (!workingImage) {
        throw new Error("No working image available.");
    }

    return copyImage(workingImage);
}

// 4. UPDATE WORKING IMAGE
export function updateWorkingImage(image) {
    if (!originalImage) {
        throw new Error("Load an image first.");
    }

    if (
        !image ||
        image.width !== originalImage.width ||
        image.height !== originalImage.height ||
        image.data.length !== image.width * image.height * 4
    ) {
        throw new Error("Invalid image buffer.");
    }

    workingImage = copyImage(image);

    return getWorkingImage();
}

// 5. RESET TO ORIGINAL IMAGE
export function resetImage() {
    if (!originalImage) {
        throw new Error("No original image to reset.");
    }

    workingImage = copyImage(originalImage);

    return getWorkingImage();
}

// 6. EXPORT WORKING IMAGE AS PNG
export async function exportImage() {

    if (!workingImage) {
        throw new Error("No image available to export.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = workingImage.width;
    canvas.height = workingImage.height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("Canvas is not supported.");
    }

    const imageData = new ImageData(
        new Uint8ClampedArray(workingImage.data),
        workingImage.width,
        workingImage.height
    );

    ctx.putImageData(imageData, 0, 0);

    // Convert canvas to PNG
    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
            if (result) {
                resolve(result);
            } else {
                reject(new Error("PNG export failed."));
            }
        }, "image/png");
    });

    // Download PNG file
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "processed-image.png";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    return true;
                   }
          
