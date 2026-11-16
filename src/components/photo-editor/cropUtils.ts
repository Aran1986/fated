export const getCroppedImg = (
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
  flip = { horizontal: false, vertical: false },
  filter = 'none'
): Promise<string> => {
  const image = new Image();
  image.src = imageSrc;
  
  return new Promise((resolve, reject) => {
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('No 2d context'));
      }

      const maxDim = 800;
      let targetWidth = pixelCrop.width;
      let targetHeight = pixelCrop.height;
      if (targetWidth > maxDim || targetHeight > maxDim) {
        const scale = maxDim / Math.max(targetWidth, targetHeight);
        targetWidth = Math.round(targetWidth * scale);
        targetHeight = Math.round(targetHeight * scale);
      }

      // set canvas size to match the scaled bounding box
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      // apply filter
      ctx.filter = filter;

      // draw cropped & scaled image
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        targetWidth,
        targetHeight
      );

      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    image.onerror = (error) => reject(error);
  });
};
