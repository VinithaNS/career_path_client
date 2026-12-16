// import { useEffect, useState } from "react";

// import { useParams, useNavigate } from "react-router-dom";

// import {
//   ArrowLeft,
//   BookOpen,
//   Briefcase,
//   CheckCircle2,
//   GraduationCap,
//   RefreshCw,
//   ShieldCheck,
//   ChevronRight
// } from "lucide-react";

// import { getAllCourses } from "../../services/degreeCourseService";
// import { getGroupById } from "../../services/eleventhGroupService";

// import "./eleventhGroup.css";

// const EleventhGroupDetail = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [group, setGroup] = useState(null);
//   const [allDegrees, setAllDegrees] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let isMounted = true;
//     const fetchData = async () => {
//       try {
//         setLoading(true);
//         // Fetch group details and all degree courses concurrently[cite: 1]
//         const [groupRes, degreesRes] = await Promise.all([
//           getGroupById(id),
//           getAllCourses()
//         ]);

//         if (isMounted) {
//           setGroup(groupRes?.data || groupRes || null);
//           setAllDegrees(degreesRes?.data || degreesRes || []);
//         }
//       } catch (err) {
//         if (isMounted) {
//           setError(err.message || "Failed to load stream details.");
//         }
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     };

//     if (id) {
//       fetchData();
//     }
//     return () => {
//       isMounted = false;
//     };
//   }, [id]);

//   // Safe category click handler with URL encoding[cite: 1]
//   const handleCategoryClick = (categoryName) => {
//     const cleanName = categoryName.trim();
//     navigate(`/degrees/category/${encodeURIComponent(cleanName)}`);
//   };

//   // API integration to query course details and navigate to Colleges Directory[cite: 1]
//   const handleDegreeClick = async (degItem) => {
//     const degName =
//       typeof degItem === "string"
//         ? degItem.trim()
//         : degItem.courseName || degItem.name || degItem.title;

//     try {
//       const response = await fetch(
//         `https://career-path-asor.onrender.com/api/degree-courses/by-name?name=${encodeURIComponent(degName)}`
//       );
//       const data = await response.json();

//       if (data && (data.success || data.data)) {
//         const course = data.data || data;
//         const courseName = course.courseName || degName;
//         const categoryName = course.categoryName || "";
//         navigate(
//           `/colleges?course=${encodeURIComponent(courseName)}&type=${encodeURIComponent(categoryName || degName)}`
//         );
//       } else {
//         navigate(`/colleges?search=${encodeURIComponent(degName)}`);
//       }
//     } catch (err) {
//       console.error("Failed to fetch course details from endpoint:", err);
//       navigate(`/colleges?search=${encodeURIComponent(degName)}`);
//     }
//   };

//   // Navigate to career milestones and roadmaps[cite: 1]
//   const handleCareerClick = (careerItem) => {
//     const careerName =
//       typeof careerItem === "string"
//         ? careerItem
//         : careerItem.name || careerItem.title;
//     navigate(`/careers/${encodeURIComponent(careerName)}`);
//   };

//   if (loading) {
//     return (
//       <div className="eleventh-loading-box">
//         <RefreshCw size={24} className="spin" />
//         <span>Loading Stream Roadmap...</span>
//       </div>
//     );
//   }

//   if (error || !group) {
//     return (
//       <div className="max-w-md mx-auto mt-20 p-8 bg-white border border-gray-100 rounded-3xl text-center shadow-lg">
//         <h3 className="text-xl font-bold text-gray-800 mb-2">
//           Stream Not Found
//         </h3>
//         <p className="text-gray-500 text-sm mb-6">
//           {error || "The requested academic group could not be loaded."}
//         </p>
//         <button
//           onClick={() => navigate(-1)}
//           className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors cursor-pointer"
//         >
//           <ArrowLeft size={16} /> Go Back
//         </button>
//       </div>
//     );
//   }

//   const gName = group.groupName || "Academic Stream";
//   const gCode = group.groupCode || "STREAM";
//   const subjects = group.subjects || [
//     "Physics",
//     "Chemistry",
//     "Mathematics",
//     "English"
//   ];
//   const eligibilityText =
//     group.eligibility ||
//     "Students who have completed 10th standard with required marks.";

//   // Degree categories mapping[cite: 1]
//   const degreeCategories = [
//     {
//       title: "Medical and Healthcare",
//       icon: "🩺",
//       desc: "MBBS, BDS, Nursing & Pharmacy"
//     },
//     {
//       title: "Engineering and Technology",
//       icon: "⚙️",
//       desc: "Computer Science, AI/ML & Mechanical"
//     },
//     {
//       title: "Pure Science and Life Sciences",
//       icon: "🔬",
//       desc: "Biotechnology, Microbiology & Genetics"
//     },
//     {
//       title: "Agriculture and Allied Sciences",
//       icon: "🌾",
//       desc: "Agriculture, Horticulture & Veterinary"
//     },
//     {
//       title: "Computer Applications and IT",
//       icon: "💻",
//       desc: "BCA & Software Development"
//     },
//     {
//       title: "Architecture and Design",
//       icon: "🏛️",
//       desc: "B.Arch, B.Plan & Interior Design"
//     },
//     {
//       title: "Business, Analytics and Other Degrees",
//       icon: "📈",
//       desc: "BBA, Commerce & Psychology"
//     },
//     {
//       title: "Computer Science and Software Engineering",
//       icon: "💻",
//       desc: "B.Tech CSE & Software Engineering"
//     }
//   ];

//   const careerPaths = group.careerOptions || [
//     "Software Engineer",
//     "Data Scientist",
//     "Product Manager"
//   ];

//   return (
//     <div className="max-w-6xl mx-auto px-4 py-10">
//       <button
//         onClick={() => navigate(-1)}
//         className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-purple-600 transition-colors mb-8 bg-gray-50 hover:bg-purple-50 px-4 py-2 rounded-xl border border-gray-100 cursor-pointer"
//       >
//         <ArrowLeft size={16} /> Back to Streams
//       </button>

//       {/* Hero Header */}
//       <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden mb-8">
//         <div className="absolute right-0 top-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
//         <div className="relative z-10">
//           <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-purple-500/30 text-purple-200 rounded-full border border-purple-400/20 inline-block mb-4">
//             Code: {gCode}
//           </span>
//           <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
//             {gName}
//           </h1>
//           <p className="text-purple-200 text-sm sm:text-base leading-relaxed max-w-2xl">
//             {group.description}
//           </p>
//         </div>
//       </div>

//       {/* Eligibility Section */}
//       <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
//         <div className="flex items-center gap-3 mb-4">
//           <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
//             <ShieldCheck size={20} />
//           </div>
//           <h3 className="text-lg font-bold text-gray-900">
//             Eligibility Criteria
//           </h3>
//         </div>
//         <div className="p-4 bg-purple-50/40 border border-purple-100/60 rounded-2xl text-gray-700 text-sm leading-relaxed">
//           {eligibilityText}
//         </div>
//       </div>

//       {/* Core Subjects */}
//       <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
//         <div className="flex items-center gap-3 mb-6">
//           <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
//             <BookOpen size={20} />
//           </div>
//           <h3 className="text-lg font-bold text-gray-900">Core Subjects</h3>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//           {subjects.map((sub, i) => (
//             <div
//               key={i}
//               className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl text-gray-800 text-sm font-semibold border border-gray-100"
//             >
//               <CheckCircle2
//                 size={18}
//                 className="text-purple-600 flex-shrink-0"
//               />
//               <span>{sub}</span>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* College Course & Degree Domain Categories */}
//       <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
//         <div className="flex items-center gap-3 mb-2">
//           <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
//             <GraduationCap size={20} />
//           </div>
//           <h3 className="text-lg font-bold text-gray-900">
//             College Course & Degree Domains
//           </h3>
//         </div>
//         <p className="text-xs text-gray-400 mb-6 ml-12">
//           Select a professional domain category to view specialized degree
//           programs
//         </p>

//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//           {degreeCategories.map((cat, i) => (
//             <div
//               key={i}
//               onClick={() => handleCategoryClick(cat.title)}
//               className="p-5 bg-gray-50 hover:bg-purple-50/50 border border-gray-100 rounded-2xl transition-all cursor-pointer group shadow-2xs hover:shadow-md flex items-center justify-between"
//             >
//               <div>
//                 <div className="text-2xl mb-2">{cat.icon}</div>
//                 <h4 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors mb-1">
//                   {cat.title}
//                 </h4>
//                 <p className="text-[11px] text-gray-500 leading-normal">
//                   {cat.desc}
//                 </p>
//               </div>
//               <ChevronRight
//                 size={18}
//                 className="text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all flex-shrink-0 ml-3"
//               />
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Career Opportunities */}
//       <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-6">
//         <div className="flex items-center gap-3 mb-2">
//           <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
//             <Briefcase size={20} />
//           </div>
//           <h3 className="text-lg font-bold text-gray-900">
//             Career Opportunities
//           </h3>
//         </div>
//         <p className="text-xs text-gray-400 mb-6 ml-12">
//           Click any career role to view its milestone roadmap
//         </p>

//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//           {careerPaths.map((career, i) => {
//             const carName =
//               typeof career === "string" ? career : career.name || career.title;
//             return (
//               <div
//                 key={i}
//                 onClick={() => handleCareerClick(career)}
//                 className="flex items-center justify-between p-4 bg-gray-50 hover:bg-amber-50/50 border border-gray-100 rounded-2xl transition-all cursor-pointer group shadow-2xs hover:shadow-md"
//               >
//                 <div className="flex items-center gap-2.5 text-sm font-bold text-gray-800">
//                   <CheckCircle2 size={16} className="text-amber-500" />
//                   <span>{carName}</span>
//                 </div>
//                 <span className="text-gray-400 group-hover:text-amber-600 transition-transform group-hover:translate-x-1">
//                   &rarr;
//                 </span>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EleventhGroupDetail;



import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

import { useEleventhGroupDetail } from "../../hooks/useEleventhGroups";
import "./eleventhGroup.css";

// Helper map to assign consistent icons and descriptions to domain titles dynamically
const DOMAIN_METADATA = {
  "Medical and Healthcare": {
    icon: "🩺",
    desc: "MBBS, BDS, Nursing & Pharmacy"
  },
  "Engineering and Technology": {
    icon: "⚙️",
    desc: "Computer Science, AI/ML & Mechanical"
  },
  "Pure Science and Life Sciences": {
    icon: "🔬",
    desc: "Biotechnology, Microbiology & Genetics"
  },
  "Agriculture and Allied Sciences": {
    icon: "🌾",
    desc: "Agriculture, Horticulture & Veterinary"
  },
  "Computer Applications and IT": {
    icon: "💻",
    desc: "BCA & Software Development"
  },
  "Architecture and Design": {
    icon: "🏛️",
    desc: "B.Arch, B.Plan & Interior Design"
  },
  "Business, Analytics and Other Degrees": {
    icon: "📈",
    desc: "BBA, Commerce & Psychology"
  },
  "Computer Science and Software Engineering": {
    icon: "💻",
    desc: "B.Tech CSE & Software Engineering"
  },
  "Commerce and Financial Studies": {
    icon: "📊",
    desc: "B.Com, Accounting & Corporate Finance"
  },
  "Humanities and Arts": {
    icon: "📚",
    desc: "B.A. LL.B, Psychology & Literature"
  }
};

const getDomainMeta = (title) => {
  return DOMAIN_METADATA[title] || {
    icon: "🎓",
    desc: "Explore specialized courses and career paths."
  };
};

const EleventhGroupDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: group,
    isLoading: loading,
    isError,
    error
  } = useEleventhGroupDetail(id);

  // Safe category click handler with URL encoding
  const handleCategoryClick = (categoryName) => {
    if (!categoryName) return;
    const cleanName = categoryName.trim();
    navigate(`/degrees/category/${encodeURIComponent(cleanName)}`);
  };

  // Safe career click handler
  const handleCareerClick = (careerItem) => {
    const careerName =
      typeof careerItem === "string"
        ? careerItem
        : careerItem?.name || careerItem?.title;
    if (careerName) {
      navigate(`/careers/${encodeURIComponent(careerName)}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse" aria-busy="true">
        <div className="h-9 w-36 bg-slate-200 rounded-xl mb-8" />
        <div className="h-52 w-full bg-slate-200 rounded-3xl mb-8" />
        <div className="h-32 w-full bg-slate-200 rounded-3xl mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-16 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !group) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white border border-gray-100 rounded-3xl text-center shadow-lg">
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Stream Not Found
        </h3>
        <p className="text-gray-500 text-sm mb-6">
          {error?.message || "The requested academic group could not be loaded."}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const gName = group.groupName || group.name || group.title || "Academic Stream";
  const gCode = group.groupCode || group.code || "STREAM";
  const subjects = group.coreSubjects || group.subjects || [];
  const eligibilityText = group.eligibility || "Students who have completed 10th standard with required marks.";
  
  // Dynamically pull course options (domains) and career options specific to this fetched stream document
  const domainCategories = group.courseOptions || [];
  const careerPaths = group.careerOptions || group.careers || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-purple-600 transition-colors mb-8 bg-gray-50 hover:bg-purple-50 px-4 py-2 rounded-xl border border-gray-100 cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to Streams
      </button>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden mb-8">
        <div className="absolute right-0 top-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-purple-500/30 text-purple-200 rounded-full border border-purple-400/20 inline-block mb-4">
            Code: {gCode}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            {gName}
          </h1>
          <p className="text-purple-200 text-sm sm:text-base leading-relaxed max-w-2xl">
            {group.description}
          </p>
        </div>
      </div>

      {/* Eligibility Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <ShieldCheck size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            Eligibility Criteria
          </h3>
        </div>
        <div className="p-4 bg-purple-50/40 border border-purple-100/60 rounded-2xl text-gray-700 text-sm leading-relaxed">
          {eligibilityText}
        </div>
      </div>

      {/* Core Subjects */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Core Subjects</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {subjects.map((sub, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl text-gray-800 text-sm font-semibold border border-gray-100"
            >
              <CheckCircle2
                size={18}
                className="text-purple-600 flex-shrink-0"
              />
              <span>{sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stream-Specific Dynamic College Course & Degree Domain Categories */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <GraduationCap size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            College Course & Degree Domains
          </h3>
        </div>
        <p className="text-xs text-gray-400 mb-6 ml-12">
          Select a professional domain category to view specialized degree programs for {gName}
        </p>

        {domainCategories.length === 0 ? (
          <p className="text-sm text-gray-500 ml-12">No specific degree domains listed for this stream.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {domainCategories.map((domainTitle, i) => {
              const meta = getDomainMeta(domainTitle);

              return (
                <div
                  key={i}
                  onClick={() => handleCategoryClick(domainTitle)}
                  className="p-5 bg-gray-50 hover:bg-purple-50/50 border border-gray-100 rounded-2xl transition-all cursor-pointer group shadow-2xs hover:shadow-md flex items-center justify-between"
                >
                  <div>
                    <div className="text-2xl mb-2">{meta.icon}</div>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors mb-1">
                      {domainTitle}
                    </h4>
                    <p className="text-[11px] text-gray-500 leading-normal line-clamp-2">
                      {meta.desc}
                    </p>
                  </div>
                  <ChevronRight
                    size={18}
                    className="text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all flex-shrink-0 ml-3"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stream-Specific Career Opportunities */}
      {careerPaths.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Briefcase size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Career Opportunities
            </h3>
          </div>
          <p className="text-xs text-gray-400 mb-6 ml-12">
            Click any career role to view its milestone roadmap
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {careerPaths.map((career, i) => {
              const carName =
                typeof career === "string" ? career : career?.name || career?.title || "Career Option";
              return (
                <div
                  key={i}
                  onClick={() => handleCareerClick(career)}
                  className="flex items-center justify-between p-4 bg-gray-50 hover:bg-amber-50/50 border border-gray-100 rounded-2xl transition-all cursor-pointer group shadow-2xs hover:shadow-md"
                >
                  <div className="flex items-center gap-2.5 text-sm font-bold text-gray-800">
                    <CheckCircle2 size={16} className="text-amber-500" />
                    <span>{carName}</span>
                  </div>
                  <span className="text-gray-400 group-hover:text-amber-600 transition-transform group-hover:translate-x-1">
                    &rarr;
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default EleventhGroupDetail;