import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <div>
        <p
          style={{
            margin: "0 0 8px",
            fontSize: "14px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          404
        </p>
        <h1 style={{ margin: "0 0 16px", fontSize: "32px" }}>
          Такой страницы в архиве нет
        </h1>
        <Link href="/" style={{ color: "inherit" }}>
          Вернуться к витрине
        </Link>
      </div>
    </main>
  );
}
