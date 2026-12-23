const figure = document.getElementById("bug-map");

if (figure) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      import("./view").then(
        (view) => view.mountBugMap(figure),
        () => {
          figure.dataset.state = "failed";
        },
      );
    },
    { rootMargin: "400px" },
  );
  observer.observe(figure);
}
