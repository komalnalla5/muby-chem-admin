import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../services/api";
import ManufacturingForm from "./ManufacturingForm";
import { ArrowLeft, Pencil, ExternalLink } from "lucide-react";
import { BANNER_URL } from "../../config";

// Manufacturing View page
function Manufacturing() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [showForm, setShowForm] = useState(searchParams.get("edit") === "1");

  const load = async () => {
    try {
      const res = await api.get("/about-us");
      setData(res.data.data.aboutus);
      console.log("check data", res.data.data.aboutus);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p>Loading...</p>;

  const hasData = Boolean(data?.mfg_banner_title); //check value is avialble or not
  // if no data yet: go straight to the Add form
  if (!hasData || showForm) {
    return (
      <ManufacturingForm
        data={data}
        onCancel={() => (hasData ? setShowForm(false) : navigate("/aboutus"))}
       onSuccess={() => navigate("/aboutus")}
      />
    );
  }
 // ---------- VIEW ----------
  const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
  const label = "text-xs font-medium text-slate-500";
  const value = "mt-0.5 text-sm text-slate-800 break-words";

  const Item = ({ title, children }) => (
    <div>
      <p className={label}>{title}</p>
      <div className={value}>{children || "—"}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-slate-900">Manufacturing Overview ok</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#6b96bb] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80a9cc]"
          >
            <Pencil size={14} />
            Edit
          </button>
            <button
            onClick={() => navigate("/aboutus")}
              className="btn btn-back"
             >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      </div>

      {/* BANNER */}
      <section className="relative h-64 overflow-hidden rounded-2xl bg-[#7b3031]">
        <img
          src={`${BANNER_URL}/${data.mfg_banner_img}`}
          alt={data.mfg_banner_img_alt_text}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
          <h2 className="text-2xl font-bold md:text-4xl">{data.mfg_banner_title}</h2>
          <p className="mt-2 text-sm text-white/80">
            Image alt: {data.mfg_banner_img_alt_text || "—"}
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              data.mfg_status === 1
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {data.mfg_status === 1 ? "Active" : "Inactive"}
          </span>
        </div>
      </section>

    {/* DESCRIPTION + EXPLORE */}
    <div className="grid gap-6 lg:grid-cols-2">
    <section className={card}>
        <h3 className="mb-3 text-lg font-semibold text-[#7b3031]">Description</h3>
        <div
        className="space-y-3 text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere] [&_strong]:text-slate-900"
        dangerouslySetInnerHTML={{ __html: data.mfg_description }}
        />
    </section>
    <section className={card}>
        <h3 className="mb-3 text-lg font-semibold text-[#7b3031]">Explore & Video</h3>
        <div className="space-y-4">
        <Item title="Explore Title">{data.mfg_explore_title}</Item>
        <Item title="YouTube Link">
            {data.mfg_youtube_link && (
            <a
                href={data.mfg_youtube_link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 break-all text-[#7b3031] hover:underline"
            >
                <ExternalLink size={14} />
                {data.mfg_youtube_link}
            </a>
            )}
        </Item>
        </div>
    </section>
    </div>

      {/* SEO */}
      <section className={card}>
        <h3 className="mb-3 text-lg font-semibold text-[#7b3031]">SEO Meta</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Item title="Meta Title">{data.mfg_meta_title}</Item>
          <Item title="Meta Keyword">{data.mfg_meta_keyword}</Item>
          <Item title="Meta Description">{data.mfg_meta_description}</Item>
          <Item title="Canonical Link">{data.mfg_meta_canonical}</Item>
          <div className="sm:col-span-2">
            <Item title="Meta Schema">
              <pre className="whitespace-pre-wrap break-words text-xs">
                {data.mfg_meta_schema}
              </pre>
            </Item>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Manufacturing;