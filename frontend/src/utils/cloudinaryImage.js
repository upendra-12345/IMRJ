// ==========================================
// CLOUDINARY IMAGE OPTIMIZATION
// ==========================================

export const optimizeCloudinaryImage = (
    imageUrl,
    options = {}
) => {
    if (!imageUrl || typeof imageUrl !== "string") {
        return "";
    }

    const {
        width = 700,
        height,
        quality = "auto",
        format = "auto",
        crop = "limit",
    } = options;

    try {
        const url = new URL(imageUrl);

        if (!url.hostname.includes("cloudinary.com")) {
            return imageUrl;
        }

        const transformations = [
            `f_${format}`,
            `q_${quality}`,
            `w_${width}`,
        ];

        if (height) {
            transformations.push(`h_${height}`);
        }

        if (crop) {
            transformations.push(`c_${crop}`);
        }

        url.pathname = url.pathname.replace(
            "/image/upload/",
            `/image/upload/${transformations.join(",")}/`
        );

        return url.toString();

    } catch (error) {
        console.error("Image optimization error:", error);
        return imageUrl;
    }
};