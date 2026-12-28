/* Shimmer in a photo's frame until it loads (see css/photos.css). Photos that are already loaded are left alone. */
function photos(root) {
  root.querySelectorAll("img").forEach((img) => {
    if (img.complete) return;
    const frame = img.parentElement;
    const clear = () => frame.classList.remove("sk", "rv");
    frame.classList.add("sk");
    img.addEventListener("error", clear, { once: true });
    img.addEventListener("load", () => {
      frame.classList.replace("sk", "rv");
      setTimeout(clear, 750);
    }, { once: true });
  });
}
