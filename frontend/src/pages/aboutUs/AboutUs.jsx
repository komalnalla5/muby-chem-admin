import { useEffect, useState } from "react";
import api from "../../services/api";
import { BANNER_URL } from "../../config";
import AddAboutUs from "./AddAboutUs";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const imgUrl = (p) => (!p ? "" : p.startsWith("http") ? p : `${BASE_URL}${p}`);
function AboutUs() {
  const [about, setAbout] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // fetch about us data
  const loadAboutUs = async () => {
    try {
      const res = await api.get("/about-us");
      setAbout(res.data.data.aboutus);
      setTabs(res.data.data.tabs);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAboutUs();
  }, []);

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

// if about us data not available then display Add about us section 
  if (!about) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">No About Us Content Available</h2>
        <p className="mt-2 text-slate-500">
          Add About Us content from the admin panel to display it on your website.
        </p>
       <button
        onClick={() => setShowForm(true)}
        className="mt-6 rounded bg-[#7b3031] px-5 py-2 text-white hover:opacity-90"
      >
        Add About Us
      </button>
      </div>
    );
  }

  // Display status  on header
  const badge = (status) => (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        status === 1 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {status === 1 ? "Active" : "Inactive"}
    </span>
  );

  // Display view list page
  const label = "text-xs font-semibold uppercase tracking-wide text-slate-500";
  const value = "mt-1 text-slate-800";
  const card = "rounded-xl border bg-white p-6 shadow-sm";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">About Us</h2>
        {badge(about.status)}
      </div>
      <div className={card}>
        <h3 className="mb-4 text-lg font-semibold text-[#7b3031]">Hero Section</h3>
        <div className="grid gap-6 md:grid-cols-[320px_1fr]">
          <img
            src={`${BANNER_URL}/${about.hero_image}`}
            alt={about.hero_img_alt_text}
            className="h-44 w-full rounded-lg border object-cover"
          />
          <div className="space-y-4">
            <div>
              <p className={label}>Hero Title</p>
              <p className={value}>{about.hero_title}</p>
            </div>
            <div>
              <p className={label}>Hero Image Alt Text</p>
              <p className={value}>{about.hero_img_alt_text}</p>
            </div>
              <div>
            <p className={label}>Why Choose Title</p>
            <p className={value}>{about.why_choose_title}</p>
          </div>
          </div>
        </div>
      </div>

      {/* INTRO and VIDEO */}
      <div className={card}>
        <h3 className="mb-4 text-lg font-semibold text-[#7b3031]">Intro & Video</h3>
        <div className="space-y-4">
          <div>
            <p className={label}>Intro Content</p>
            <div
              className="mt-1 space-y-3 text-slate-700 [&_strong]:text-slate-900"
              dangerouslySetInnerHTML={{ __html: about.intro_content }}
            />
          </div>
          <div>
            <p className={label}>Video URL</p>
            <p className={`${value} break-all`}>{about.video_url}</p>
          </div>
        </div>
      </div>
      <div className={card}>
        <h3 className="mb-4 text-lg font-semibold text-[#7b3031]">Global Reach</h3>
        <div className="grid gap-6 md:grid-cols-[320px_1fr]">
          <img
           src={`${BANNER_URL}/${about.global_reach_image}`}
            alt={about.global_reach_img_alt_text}
            className="h-44 w-full rounded-lg border object-cover"
          />
          <div className="space-y-4">
            <div>
              <p className={label}>Global Reach Text</p>
              <p className={value}>{about.global_reach_text}</p>
            </div>
            <div>
              <p className={label}>Image Alt Text</p>
              <p className={value}>{about.global_reach_img_alt_text}</p>
            </div>
          </div>
        </div>
      </div>
      {/* TABS */}
      <h2 className="pt-2 text-2xl font-bold text-slate-900">Tabs</h2>
      {tabs.map((tab) => (
        <div key={tab.id} className={card}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#7b3031]">{tab.title_name}</h3>
            {badge(tab.status)}
          </div>
          <div className="grid gap-6 md:grid-cols-[320px_1fr]">
            <img
              src={`${BANNER_URL}/${tab.image}`}
              alt={tab.img_alt}
              className="h-44 w-full rounded-lg border object-cover"
            />
            <div className="space-y-4">
              <div >
                <p className={label}>Title: <span className={value}> {tab.title_name}</span></p>
              </div>
              <div>
                <p className={label}>Image Alt: <span className={value}>{tab.img_alt} </span></p>
              </div>
              <div>
                <p className={label}>Description: </p>
                <p className={value}>{tab.description}</p>
              </div>
              <div>
                <p className={label}>Points: </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-800">
                  {tab.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className={label}>Sort Order: <span className={value}>{tab.sort_order}</span></p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default AboutUs;