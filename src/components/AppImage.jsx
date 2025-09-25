import React from 'react';

function Image({
  src,
  alt = "Image Name",
  className = "",
  ...props
}) {

  // Merge parent onError with default fallback
  const handleError = (e) => {
    if (props.onError) {
      try {
        props.onError(e);
      } catch (err) {
        console.warn('Error in parent onError handler:', err);
      }
    } else {
      // Default fallback only if no parent onError
      e.target.src = '/assets/images/no_image.png';
    }
  };
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={handleError}
      {...props}
    />
  );
}

export default Image;
