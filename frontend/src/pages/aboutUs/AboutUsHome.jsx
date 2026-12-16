import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Factory, FlaskConical, Settings } from "lucide-react";
import api from "../../services/api";
import EditAboutUs from "./EditAboutUs";
import { BANNER_URL } from "../../config";
import Swal from "sweetalert2";

// Landing page with the 3 cards
const SECTIONS = [
  {
    key: "company",
    heading: "Company Overview",
    Icon: Building2,
    path: "/aboutus/company",
    imageKey: "hero_image",
    titleKey: "hero_title",
    statusKey: "status",
    dateKey: "company_updated_at",
  },
  {
    key: "mfg",
    heading: "Manufacturing Overview",
    Icon: Factory,
    path: "/aboutus/manufacturing",
    imageKey: "mfg_banner_img",
    titleKey: "mfg_banner_title",
    statusKey: "mfg_status",
    dateKey: "mfg_updated_at",
  },
  {
    key: "rnd",
    heading: "Research & Development",
    Icon: FlaskConical,
    path: "/aboutus/research",
    imageKey: "rnd_banner_img",
    titleKey: "rnd_banner_title",
    statusKey: "rnd_status",
    dateKey: "rnd_updated_at",
  },
];

const StatusBadge = ({ status }) => (
  <span
    className={`rounded-full px-3 py-1 text-xs font-semibold ${
      status === 1 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
    }`}
  >
    {status === 1 ? "Active" : "Inactive"}
  </span>
);

function AboutUsHome() {
  const navigate = useNavigate();
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  // const [editSection, setEditSection] = useState(null);

  const loadAbout = async () => {
    try {
      const res = await api.get("/about-us");
      setAbout(res.data.data.aboutus);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (s) => {
  const extra =
    s.key === "company" ? " This also deletes all its tabs (Mission, Vision...)." : "";

  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Delete "${s.heading}" content?${extra} This cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#7b3031",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "No",
  });

  if (!result.isConfirmed) return;

  try {
    await api.delete(`/about-us/section/${s.key}`);
    await Swal.fire({
      title: "Deleted!",
      text: `${s.heading} has been deleted.`,
      icon: "success",
      confirmButtonColor: "#7b3031",
      timer: 1500,
    });
    loadAbout(); // reload the cards
  } catch (error) {
    console.log(error);
    Swal.fire({
      title: "Error",
      text: error.response?.data?.message || "Failed to delete",
      icon: "error",
      confirmButtonColor: "#7b3031",
    });
  }
};

  useEffect(() => {
    loadAbout();
  }, []);

 if (showEdit) {
    return (
      <EditAboutUs
        about={about}
        onCancel={() => setShowEdit(false)}
        onSuccess={() => {
          setShowEdit(false);
          loadAbout();                 
        }}
      />
    );
  }


  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-slate-900">About Us</h1>
      <p className="mb-6 text-sm text-slate-500">
        Manage the content of each About Us page.
      </p>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {SECTIONS.map((s) => {
          const hasData = Boolean(about?.[s.titleKey]);
          const image = about?.[s.imageKey];
          const date = about?.[s.dateKey];

          return (
            <article
              key={s.key}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* image area */}
              {hasData && image ? (
                <img
                  src={`${BANNER_URL}/${image}`}
                  alt={about[s.titleKey]}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-[#7b3031]/10">
                  <s.Icon size={56} className="text-[#7b3031]" />
                </div>
              )}

              <div className="flex flex-1 flex-col gap-3 p-5">
                {/* heading + status */}
                <div className="flex items-center justify-between gap-2"> 
                  <h2 className="text-lg font-semibold text-[#7b3031]">{s.heading} </h2>
                  {hasData && <StatusBadge status={about[s.statusKey]} />}
                </div>
                {hasData ? (
                  <>
                    <p className="text-sm font-medium text-slate-800">{about[s.titleKey]}</p>
                    <p className="text-xs text-slate-500">
                      Updated: {date ? new Date(date).toLocaleDateString() : "—"}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      {s.key =="company" ? (
                        <button
                        onClick={() => navigate(s.path)}
                        className="rounded-lg bg-[#469769] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80bf9b]"
                      >
                        Manage
                      </button>
                      ):
                      (
                        <button
                        onClick={() => navigate(s.path)}
                        className="rounded-lg bg-[#469769] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80bf9b]"
                      >
                        View
                      </button>
                      )}
                      {/*<button
                        onClick={() => setShowEdit(true)}
                        className="rounded-lg bg-[#6b96bb] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80a9cc]"
                      >
                        Edit
                      </button> */}

                      {/* start */}
                      {s.key === "company" ? (
                        <button
                          onClick={() => setShowEdit(true)}
                          className="rounded-lg bg-[#6b96bb] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80a9cc]"
                        >
                          Edit
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`${s.path}?edit=1`)}
                          className="rounded-lg bg-[#6b96bb] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#80a9cc]"
                        >
                          Edit
                        </button>
                      )}
                      {/* end */}
                      <button
                        onClick={() => handleDelete(s)}
                        className="rounded-lg bg-[#e1374e] px-4 py-1 text-[15px] font-bold text-white hover:bg-[#f35f5f]"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-slate-500">No content added yet.</p>
                    <div className="mt-auto pt-2">
                      <button
                        onClick={() => navigate(s.path)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#7b3031] px-4 py-1.5 text-[15px] font-bold text-white hover:opacity-90"
                      >
                        <Settings size={15} />
                        Manage
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default AboutUsHome;