import type { Metadata } from "next";
import { SiteLink as Link } from "@/components/SiteLink";

// Next.js adds <meta name="robots" content="noindex"> to this page by itself.
export const metadata: Metadata = {
  title: "페이지를 찾지 못했어요",
};

export default function NotFound() {
  return (
    <div className="container" style={{ textAlign: "center", padding: "120px 0" }}>
      <div className="page-hero" style={{ padding: 0 }}>
        <h1>페이지를 찾지 못했어요</h1>
        <p>주소가 바뀌었거나 없는 페이지예요.</p>
      </div>
      <Link href="/" className="btn btn-primary" style={{ marginTop: 28 }}>
        처음으로
      </Link>
    </div>
  );
}
