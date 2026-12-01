// React 19 hoists <title>, <meta> and <link> into <head>.
export default function Seo({ title, description, path = "/", noindex = false }) {
  const full = title ? `${title} · Leezova Technologies` : "Leezova Technologies — Your idea, conjured into software";
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`https://leezova.com${path}`} />
      <link rel="canonical" href={`https://leezova.com${path}`} />
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
}
