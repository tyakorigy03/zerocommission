// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
// TODO: USER MUST PROVIDE THESE VALUES OR SET THEM IN .env
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'drwdgo2xm';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'zeropercentcommission';

// ------------------------------------------------------------------
// SERVICE
// ------------------------------------------------------------------

/**
 * Uploads an image file to Cloudinary
 * @param {File} file - The image file object
 * @param {Function} onProgress - Callback for upload progress (0-100) (Not supported with basic fetch, but kept for interface)
 * @returns {Promise<string>} - The secure URL of the uploaded image
 */
export const uploadImageToCloudinary = async (file, onProgress) => {
    if (!file) throw new Error("No file provided");

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    try {
        if (onProgress) onProgress(10); // Fake start progress

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
            {
                method: 'POST',
                body: formData
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || "Upload failed");
        }

        if (onProgress) onProgress(100); // Fake end progress

        const data = await response.json();
        return data.secure_url;
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        throw error;
    }
};
