import { useEffect, useState } from "react";
import api from "../../services/api";
import { BANNER_URL } from "../../config";
import AddAboutUs from "./AddAboutUs";
import EditAboutUs from "./EditAboutUs";
import EditAboutTab from "./EditAboutTab";
import AddAboutTab from "./AddAboutTab";
import Swal from "sweetalert2";
const label = "text-xs font-medium text-slate-500";
const value = "mt-0.5 text-sm text-slate-800";
const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";

const StatusBadge = ({ status, onDark = false }) => (
  <span
    className={`rounded-sm px-3 py-1 text-xs font-semibold hover:opacity-90 ${
      status === 1
        ? onDark
          ? "bg-green-700/90 text-green-950"
          : "bg-green-800 text-white"
        : onDark
        ? "bg-red-300 text-red-950"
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

  if (!about && showForm) {
    return (
      <AddAboutUs
        onCancel={() => setShowForm(false)}
        onSuccess={() => {
          setShowForm(false);
          loadAboutUs();
        }}
      />
    );
  }

  if (about && showEdit) {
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

if (!about) {
  return (
    <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">
        No About Us content yet
      </h2>
      <p className="mt-2 text-slate-500">
        Add About Us content to show it on your website.
      </p>
      <button
        onClick={() => setShowForm(true)}
        className="mt-6 rounded-lg bg-[#7b3031] px-5 py-2 text-white hover:opacity-90"
      >
        Add About Us
      </button>
    </div>
  );
}

  const sortedTabs = [...tabs].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-6">
      {/* HERO BANNER */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">About Us</h1>
        <div className="flex items-center gap-3">
          <StatusBadge status={about.status} />
          <button
            onClick={() => setShowEdit(true)}
            className="rounded bg-[#7b3031] px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Edit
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
          <p className="text-sm text-white/80">About Us</p>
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
          <p className={label}>Intro content</p>
          {/* the !whitespace-normal / break-words rules stop long lines running off the card */}
          <div
            className="mt-1 space-y-3 text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere] [&_*]:!whitespace-normal [&_*]:max-w-full [&_strong]:text-slate-900"
            dangerouslySetInnerHTML={{ __html: about.intro_content }}
          />
          <div className="mt-5">
            <p className={label}>Video URL</p>
            <a
              href={about.video_url}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 block break-all text-sm text-[#7b3031] hover:underline"
            >
              {about.video_url}
            </a>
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
            <Field title="Text">{about.global_reach_text}</Field>
            <Field title="Image alt text">{about.global_reach_img_alt_text}</Field>
          </div>
        </section>
      </div>
      {/* TABS */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-bold text-slate-900">Tabs</h2>
          <span className="text-sm text-slate-500">{sortedTabs.length} sections</span>
        </div>
        <div className="flex items-baseline gap-3" >
          <a
            href="https://mubychem.in/about"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline hover:text-blue-800"
          >
            Visit Site
          </a>
          <button
            onClick={() => setShowAddTab(true)}
            className="rounded bg-[#7b3031] px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Add Tab
          </button>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {sortedTabs.map((tab) => (
          <article key={tab.id} className={`${card} flex flex-col gap-4`}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-[#7b3031]">
                {tab.title_name}
              </h3>
              <div className="flex items-center gap-2">
                <StatusBadge status={tab.status} />

                <button
                  onClick={() => setEditTab(tab)}
                  className="rounded bg-[#7b3031] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                >
                  Edit
                </button>
                 <button
                  onClick={() => handleDeleteTab(tab)}
                  className="rounded border border-red-300 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
            <img
              src={`${BANNER_URL}/${tab.image}`}
              alt={tab.img_alt}
              className="h-40 w-full rounded-xl border object-cover"
            />
            <p className="text-sm leading-relaxed text-slate-700">
              {tab.description}
            </p>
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
          </article>
        ))}
      </div>
    </div>
  );
}

export default AboutUs;