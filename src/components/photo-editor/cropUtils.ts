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

      // set canvas size to match the bounding box
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      // apply filter
      ctx.filter = filter;

      // draw image
      ctx.translate(-pixelCrop.x, -pixelCrop.y);
      ctx.drawImage(image, 0, 0);

      resolve(canvas.toDataURL('image/jpeg'));
    };
    image.onerror = (error) => reject(error);
  });
};
