import { useEffect, useState } from "react";
import { Pencil, Eye, Plus } from "lucide-react";
import api from "../../services/api";
import { BANNER_URL } from "../../config";
import { Link } from "react-router-dom";

// shows rich text (HTML) properly
const cleanHtml = (html) => (html || "").replace(/&nbsp;/g, " ");
function RichText({ html, className = "" }) {
  if (!html) return null;
  return (
    <div
      className={`break-words [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml(html) }}
    />
  );
}

// white card with a title
function Section({ title, children }) {
  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-white p-5">
      {title && (
        <h3 className="mb-3 text-sm font-semibold uppercase text-brand">{title}</h3>
      )}
      {children}
    </div>
  );
}

// column name and value
function DetailRow({ label, children }) {
  return (
    <div className="py-2">
      <p className="text-xs text-gray-600">{label}</p>
      <div className="mt-1 break-words text-sm text-gray-800">
        {children || <span className="italic text-gray-400">Not set</span>}
      </div>
    </div>
  );
}

// comma separated text -> small tags
function Keywords({ value }) {
  const list = (value || "").split(",").map((k) => k.trim()).filter(Boolean);
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((word) => (
        <span key={word} className="rounded-full bg-brand/10 px-3 py-1 text-xs text-brand">
          {word}
        </span>
      ))}
    </div>
  );
}

// schema with its own show/hide button
function SchemaBlock({ value }) {
    const [open, setOpen] = useState(false);
    return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 hover:text-brand"
      >
        <span>{open ? "Hide Schema" : "Show Schema"}</span>
        <span>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-gray-200 bg-gray-900 p-4 text-xs leading-5 text-green-300">
          {value}
        </pre>
      )}
    </>
  );
}

function InfoCard({ title, heading, subHeading }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-xs text-gray-600">{title}</p>
      <h4 className="mt-1 text-lg font-semibold">
        {heading || <span className="text-sm italic text-gray-400">Not set</span>}
      </h4>
      <p className="mt-1 break-words text-sm text-gray-800">{subHeading}</p>
    </div>
  );
}

function HomeList() {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeSettings = async () => {
      try {
        const res = await api.get("/home");
        setHome(res.data.data[0] || null);
      } catch (err) {
        console.error("Load home error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeSettings();
  }, []);
  if (loading) {
    return <p>Loading...</p>;
  }

  if (!home) {
    return (
      <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-semibold">No home page settings yet</h2>
        <p className="mt-1 text-sm text-gray-600">
          Add the banner, headings and SEO details for the home page.
        </p>
        <Link
          to="/home/add"
          className="mt-6 flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
        >
          <Plus size={16} />
          Add Setting
        </Link>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">Website Settings</h1>
        <div className="flex items-center gap-2">
          <a
            href="https://www.mubychem.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <Eye size={16} />
            View site
          </a>
          <Link
            to={`/home/edit/${home.id}`}
            className="flex items-center gap-2 rounded bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark"
          >
            <Pencil size={16} />
            Edit Setting
          </Link>
        </div>
      </div>

      {/* ===== HOME PAGE ===== */}
      <h2 className="mb-2 mt-2 text-lg font-bold text-gray-800">Home Page</h2>
      <div className="relative overflow-hidden rounded-2xl bg-gray-200">
        <img
          src={`${BANNER_URL}/${home.banner_img}`}
          alt={home.banner_img_alt_text}
          className="h-64 w-full object-cover sm:h-72"
        />
        <div className="absolute bottom-0 left-0 max-w-xl rounded-tr-3xl bg-white/90 p-5">
          <h3 className="text-2xl font-semibold text-brand">{home.banner_heading}</h3>
          <RichText html={home.banner_description} className="mt-2 line-clamp-3 text-sm" />
        </div>
      </div>
      <p className="mt-2 text-xs text-gray-600">
        Alt text: {home.banner_img_alt_text || "Not set"} &nbsp;|&nbsp; About Us section:{" "}
        {home.about_us_show === "no" ? "Hidden" : "Shown"}
      </p>
      {/* products and market block */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <InfoCard
          title="Products section"
          heading={home.product_heading}
          subHeading={home.product_sub_heading}
        />
        <InfoCard
          title="Market section"
          heading={home.market_heading}
          subHeading={home.market_sub_heading}
        />
      </div>

      {/* Home page SEO details */}
      <Section title="Home page SEO">
        <div className="grid gap-x-8 md:grid-cols-2">
          <DetailRow label="Meta title">{home.meta_title}</DetailRow>
          <DetailRow label="Canonical URL">{home.meta_canonical}</DetailRow>
          <DetailRow label="Meta description">{home.meta_description}</DetailRow>
          <DetailRow label="Meta keywords">
            {home.meta_keyword && <Keywords value={home.meta_keyword} />}
          </DetailRow>
          <DetailRow label="Meta schema">
            {home.meta_schema && <SchemaBlock value={home.meta_schema} />}
          </DetailRow>
        </div>
      </Section>

      {/* ===== PRODUCTS PAGE ===== */}
      <h2 className="mb-2 mt-2 text-lg font-bold text-gray-800">Products Page</h2>
      <Section title="Banner and content">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="shrink-0">
            <p className="mb-1 text-xs text-gray-600">Product banner image</p>
            {home.pro_banner_img ? (
              <img
                src={`${BANNER_URL}/${home.pro_banner_img}`}
                alt={home.pro_alt_text || "Product banner"}
                className="h-58 w-full rounded-lg object-cover sm:w-99"
              />
            ) : (
              <div className="flex h-44 w-full items-center justify-center rounded-lg bg-gray-100 text-xs italic text-gray-400 sm:w-72">
                No image
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 ml-4">
            <DetailRow label="Image alt text">{home.pro_alt_text}</DetailRow>
            <DetailRow label="Product heading">{home.pro_heading}</DetailRow>
            <DetailRow label="Product description">{home.pro_img_description}</DetailRow>
          </div>
        </div>
        <div className="mt-3 border-t border-gray-100 pt-2">
          <DetailRow label="Muby Chem expertise">
            <RichText html={home.muby_chem_expertise} />
          </DetailRow>
        </div>
      </Section>
      {/* products SEO */}
      <Section title="Products page SEO">
        <div className="grid gap-x-8 md:grid-cols-2">
          <DetailRow label="Meta title">{home.pro_meta_title}</DetailRow>
          <DetailRow label="Canonical URL">{home.pro_meta_canonical}</DetailRow>
          <DetailRow label="Meta description">{home.pro_meta_description}</DetailRow>
          <DetailRow label="Meta keywords">
            {home.pro_meta_keyword && <Keywords value={home.pro_meta_keyword} />}
          </DetailRow>
          <DetailRow label="Meta schema">
            {home.pro_meta_schema && <SchemaBlock value={home.pro_meta_schema} />}
          </DetailRow>
        </div>
      </Section>
    </div>
  );
}

export default HomeList;