export default function NotFound() {
  return (
    <div className="columns">
      <div className="left" />
      <div className="center">
        <h1 tabIndex={-1}>You took a wrong turn.</h1>
        <p>That page isn’t here. Press <kbd>H</kbd> for home or <kbd>W</kbd> for work.</p>
      </div>
      <div className="right" />
    </div>
  );
}
