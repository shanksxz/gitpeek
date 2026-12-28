import { useEffect, useRef } from "react";
import { parseAsString, useQueryState } from "nuqs";

/**
 * The image open in the viewer, kept in the address so it can be shared. Opening one adds a step to
 * the browser history, so Back closes it. Moving between images does not add more.
 */
export function useActiveImage() {
  const [activeImageId, setActiveImageId] = useQueryState("image", parseAsString);
  const canGoBackRef = useRef(false);

  useEffect(() => {
    if (!activeImageId) canGoBackRef.current = false;
  }, [activeImageId]);

  const openImage = async (imageId: string) => {
    await setActiveImageId(imageId, { history: "push", scroll: false });
    canGoBackRef.current = true;
  };

  const showImage = (imageId: string) => {
    void setActiveImageId(imageId, { history: "replace", scroll: false });
  };

  const closeImage = () => {
    // Going back leaves no extra step behind. Someone who arrived on the image has no such step,
    // and going back would take them off the site.
    if (canGoBackRef.current) {
      canGoBackRef.current = false;
      window.history.back();
      return;
    }
    void setActiveImageId(null, { history: "replace", scroll: false });
  };

  return { activeImageId, openImage, showImage, closeImage };
}
