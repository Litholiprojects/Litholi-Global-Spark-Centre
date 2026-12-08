(async () => {
  const chunkCount = 17;
  const prefix = '/images/atlas-chunks/atlas-';
  try {
    const chunks = await Promise.all(
      Array.from({ length: chunkCount }, async (_, index) => {
        const number = String(index + 1).padStart(2, '0');
        const response = await fetch(`${prefix}${number}.txt`, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`Could not load placeholder image segment ${number}`);
        return (await response.text()).trim();
      })
    );

    const base64 = chunks.join('');
    if (!base64.length || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      throw new Error('The training photo placeholder image data is incomplete.');
    }

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    const imageUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
    const imageProbe = new Image();
    imageProbe.onload = () => {
      document.documentElement.style.setProperty('--litholi-placeholder-atlas', `url("${imageUrl}")`);
      document.documentElement.classList.add('litholi-atlas-ready');
    };
    imageProbe.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      console.error('Litholi training placeholder atlas failed image validation.');
    };
    imageProbe.src = imageUrl;
  } catch (error) {
    console.error('Litholi training photo placeholders could not be loaded:', error);
  }
})();
