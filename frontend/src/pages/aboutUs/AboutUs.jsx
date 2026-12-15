import { useEffect, useState } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import { BANNER_URL } from "../../config";
import AddAboutUs from "./AddAboutUs";
import EditAboutUs from "./EditAboutUs";
import EditAboutTab from "./EditAboutTab";
import AddAboutTab from "./AddAboutTab";
import { Video, Eye } from "lucide-react";
import Swal from "sweetalert2";
const label = "text-sm font-medium text-slate-1000";
const value = "mt-0.5 text-sm text-slate-800";
const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";

// Company Overview View page.
const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
      status === 1
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {status === 1 ? "Active" : "Inactive"}
  </span>
);
const Field = ({ title, children }) => (
  <div>
    <p className={label}>{title}</p>
    <div className={value}>{children}</div>
  </div>
);

function AboutUs() {
  const [about, setAbout] = useState(null);
  const navigate = useNavigate();
  const [tabs, setTabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editTab, setEditTab] = useState(null);
  const [showAddTab, setShowAddTab] = useState(false);
  const loadAboutUs = async () => {
    try {
      const res = await api.get("/about-us");
      setAbout(res.data.data.aboutus);
      setTabs(res.data.data.tabs || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAboutUs();
  }, []);

  const handleDeleteTab = async (tab) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Delete "${tab.title_name}"? This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#7b3031",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No",
    });
    if (!result.isConfirmed) return;

    try {
      await api.delete(`/about-us/tabs/${tab.id}`);
      await Swal.fire({
        title: "Deleted!",
        text: "The tab has been deleted.",
        icon: "success",
        confirmButtonColor: "#7b3031",
        timer: 1500,
      });
      loadAboutUs();
    } catch (error) {
      console.log(error);
      Swal.fire({
        title: "Error",
        text: error.response?.data?.message || "Failed to delete tab",
        icon: "error",
        confirmButtonColor: "#7b3031",
      });
    }
  };
   if (loading) return <p>Loading...</p>;
  // Company has data only when hero_title is filled (the row can exist without it)
  const hasData = Boolean(about?.hero_title);

  // 1) no Company data: open the Add form straight away
  if (!hasData) {
    return (
      <AddAboutUs
        onCancel={() => navigate("/aboutus")}
        onSuccess={() => navigate("/aboutus")}
      />
    );
  }

  // 2) Edit the main section
  if (showEdit) {
    return (
      <EditAboutUs
        about={about}
        onCancel={() => setShowEdit(false)}
        onSuccess={() => {
          setShowEdit(false);
          loadAboutUs();
        }}
      />
    );
  }

  // 3) Edit one tab
  if (editTab) {
    return (
      <EditAboutTab
        tab={editTab}
        onCancel={() => setEditTab(null)}
        onSuccess={() => {
          setEditTab(null);
          loadAboutUs();
        }}
      />
    );
  }

  // 4) Add one tab
  if (showAddTab) {
    return (
      <AddAboutTab
        nextSort={tabs.length + 1}
        onCancel={() => setShowAddTab(false)}
        onSuccess={() => {
          setShowAddTab(false);
          loadAboutUs();
        }}
      />
    );
  }

  const sortedTabs = [...tabs].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-3">
      {/* HERO BANNER */}
      <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold text-brand">About Us</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEdit(true)}
            className="btn btn-primary"
          >
            Edit
          </button>
           <button
            onClick={() => navigate("/aboutus")}
              className="btn btn-back"
             >
            Back
          </button>
        </div>
      </div>
      <section className="relative h-64 overflow-hidden rounded-2xl bg-[#7b3031]">
        <img
          src={`${BANNER_URL}/${about.hero_image}`}
          alt={about.hero_img_alt_text}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
          <StatusBadge status={about.status} />
          <p className="text-sm text-white/80 pt-1.5 ">About Us</p>
          <h1 className="mt-1 text-2xl font-bold md:text-4xl">
            {about.hero_title}
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Image alt: {about.hero_img_alt_text} &nbsp;|&nbsp; Why choose
            title: {about.why_choose_title}
          </p>
        </div>
      </section>

      {/* INTRO + GLOBAL REACH */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className={card}>
          <h3 className="mb-4 text-lg font-semibold text-[#7b3031]">
            Intro & video
          </h3>
          <p className={label}>Intro content:</p>
          <div
            className="mt-1 space-y-3 text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere] [&_*]:!whitespace-normal [&_*]:max-w-full [&_strong]:text-slate-900"
            dangerouslySetInnerHTML={{ __html: about.intro_content }}
          />
          <div className="mt-5">
          <p className={label}>Video URL:</p>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2">
            <a
              href={about.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-sm text-sky-700 underline hover:text-sky-900"
            >
              {about.video_url}
            </a>
            <a
              href={about.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-md bg-sky-100 p-2 text-red-600 hover:bg-sky-200"
              title="Open YouTube video"
            >
             <Video size={16} />
            </a>
          </div>
        </div>
        </section>
        <section className={card}>
          <h3 className="mb-4 text-lg font-semibold text-[#7b3031]">
            Global reach
          </h3>
          <img
            src={`${BANNER_URL}/${about.global_reach_image}`}
            alt={about.global_reach_img_alt_text}
            className="h-40 w-full rounded-xl border object-cover"
          />
          <div className="mt-4 space-y-3">
            <Field title="Text:">{about.global_reach_text}</Field>
            <Field title="Image alt text:">{about.global_reach_img_alt_text}</Field>
          </div>
        </section>
      </div>

      {/* TABS */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-brand">Tabs Section ok </h1>
        </div>
        <div className="flex items-baseline gap-3" >
           <a
            href="https://mubychem.in/about"
            target="_blank"
            rel="noreferrer"
           className="btn btn-outline"
          >
            <Eye size={16} />
            View site
          </a>
          <button
            onClick={() => setShowAddTab(true)}
            className="btn btn-primary"
          >
            Add Tab
          </button>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {sortedTabs.map((tab) => (
          <article key={tab.id} className={`${card} flex flex-col gap-4`}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-[#7b3031]">{tab.title_name}</h3>
              <StatusBadge status={tab.status} />
            </div>
            <img
              src={`${BANNER_URL}/${tab.image}`}
              alt={tab.img_alt}
              className="h-40 w-full rounded-xl border object-cover"
            />
            <p className="text-sm leading-relaxed text-slate-700">{tab.description}</p>
            {tab.points?.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
                {tab.points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            )}
            <div className="mt-auto flex items-center justify-between border-t pt-3 text-xs text-slate-500">
              <span>Image alt: {tab.img_alt}</span>
              <span>Sort order: {tab.sort_order}</span>
            </div>
            <div className="flex gap-2">
             <button
              onClick={() => setEditTab(tab)}
              className="btn btn-edit"
            >
              Edit
            </button>
              <button
                onClick={() => handleDeleteTab(tab)}
                className="btn btn-delete"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default AboutUs;