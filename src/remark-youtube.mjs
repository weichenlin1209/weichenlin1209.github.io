const youtubePattern = /^\s*\{\{<\s*youtube\s+id=["'“”]([A-Za-z0-9_-]{11})["'“”]\s*>}}\s*$/;

export default function remarkYouTube() {
  return (tree) => {
    const transform = (node) => {
      if (!node.children) return;

      node.children = node.children.map((child) => {
        if (child.type === 'paragraph' && child.children?.every((node) => node.type === 'text')) {
          const match = youtubePattern.exec(child.children.map((node) => node.value).join(''));
          if (match) {
            const id = match[1];
            return {
              type: 'html',
              value: `<div class="youtube-embed" style="position:relative;width:100%;aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube video player" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>`,
            };
          }
        }

        transform(child);
        return child;
      });
    };

    transform(tree);
  };
}
