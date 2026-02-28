import type { ImageryMetrics } from '@picasso/shared';

export function collectImagery(): ImageryMetrics {
  const images = document.querySelectorAll('img');
  let imagesWithAlt = 0;
  let imagesWithDecorativeAlt = 0;
  let imagesWithoutAlt = 0;
  let responsiveImageCount = 0;
  let lowQualityImageCount = 0;

  images.forEach(img => {
    const alt = img.getAttribute('alt');
    if (alt === null) imagesWithoutAlt++;
    else if (alt === '') imagesWithDecorativeAlt++;
    else imagesWithAlt++;

    if (img.hasAttribute('srcset') || img.closest('picture')) responsiveImageCount++;

    // Check for low quality: natural size much smaller than rendered size
    const rect = img.getBoundingClientRect();
    if (img.naturalWidth > 0 && rect.width > 0) {
      const ratio = img.naturalWidth / rect.width;
      if (ratio < 0.5 && rect.width > 100) lowQualityImageCount++;
    }
  });

  // Also count picture elements with srcset
  const pictureElements = document.querySelectorAll('picture source[srcset]');
  responsiveImageCount += pictureElements.length;

  // SVGs
  const svgElements = document.querySelectorAll('svg');
  const svgCount = svgElements.length;
  const inlineSVGCount = Array.from(svgElements).filter(svg =>
    svg.closest('body') && !svg.closest('img')
  ).length;

  // Videos
  const videoCount = document.querySelectorAll(
    'video, iframe[src*="youtube"], iframe[src*="vimeo"], iframe[src*="wistia"]'
  ).length;

  return {
    totalImages: images.length,
    imagesWithAlt,
    imagesWithDecorativeAlt,
    imagesWithoutAlt,
    responsiveImageCount,
    lowQualityImageCount,
    svgCount,
    inlineSVGCount,
    videoCount,
  };
}
