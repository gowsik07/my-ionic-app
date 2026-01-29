
import React, { useState, useMemo } from 'react';
import { 
  Calculator as CalcIcon, 
  BookOpen, 
  Plus, 
  Trash2, 
  RefreshCcw, 
  TrendingUp, 
  FileCheck,
  Award,
  BarChart3,
  ChevronDown,
  GraduationCap
} from 'lucide-react';

interface Subject {
  name: string;
  credits: number;
  grade: number; // 0 to 10
}

const COMMON_SEM1: Subject[] = [
  { name: 'Professional English I', credits: 3, grade: 10 },
  { name: 'Matrices and Calculus', credits: 4, grade: 10 },
  { name: 'Engineering Physics', credits: 3, grade: 10 },
  { name: 'Engineering Chemistry', credits: 3, grade: 10 },
  { name: 'Problem Solving and Python Programming', credits: 3, grade: 10 },
  { name: 'Heritage of Tamils', credits: 1, grade: 10 },
  { name: 'Physics and Chemistry Laboratory', credits: 2, grade: 10 },
  { name: 'Python Programming Laboratory', credits: 2, grade: 10 }
];

const COMMON_SEM2: Subject[] = [
  { name: 'Professional English II', credits: 3, grade: 10 },
  { name: 'Statistics and Numerical Methods', credits: 4, grade: 10 },
  { name: 'Engineering Graphics', credits: 4, grade: 10 },
  { name: 'Tamils and Technology', credits: 1, grade: 10 },
  { name: 'Environmental Sciences and Sustainability', credits: 2, grade: 10 },
  { name: 'Basic Electrical and Electronics Engineering', credits: 3, grade: 10 },
  { name: 'Engineering Practices Laboratory', credits: 2, grade: 10 }
];

const CURRICULUM: Record<string, Record<number, Subject[]>> = {
  'CSE': {
    1: COMMON_SEM1,
    2: [
      ...COMMON_SEM2,
      { name: 'Physics for Information Science', credits: 3, grade: 10 },
      { name: 'Data Structures', credits: 3, grade: 10 },
      { name: 'Data Structures Laboratory', credits: 1.5, grade: 10 }
    ],
    3: [
      { name: 'Discrete Mathematics', credits: 4, grade: 10 },
      { name: 'Digital Principles and Computer Organization', credits: 4, grade: 10 },
      { name: 'Foundations of Data Science', credits: 3, grade: 10 },
      { name: 'Object Oriented Programming', credits: 3, grade: 10 },
      { name: 'Operating Systems', credits: 3, grade: 10 },
      { name: 'Data Science Laboratory', credits: 1.5, grade: 10 },
      { name: 'Object Oriented Programming Laboratory', credits: 1.5, grade: 10 }
    ],
    4: [
      { name: 'Theory of Computation', credits: 3, grade: 10 },
      { name: 'Artificial Intelligence and Machine Learning', credits: 4, grade: 10 },
      { name: 'Database Management Systems', credits: 3, grade: 10 },
      { name: 'Algorithms', credits: 4, grade: 10 },
      { name: 'Introduction to Operating Systems', credits: 3, grade: 10 },
      { name: 'DBMS Laboratory', credits: 1.5, grade: 10 }
    ],
    5: [
      { name: 'Computer Networks', credits: 3, grade: 10 },
      { name: 'Compiler Design', credits: 4, grade: 10 },
      { name: 'Cryptography and Cyber Security', credits: 3, grade: 10 },
      { name: 'Distributed Computing', credits: 3, grade: 10 },
      { name: 'Professional Elective I', credits: 3, grade: 10 },
      { name: 'Professional Elective II', credits: 3, grade: 10 },
      { name: 'Networks Laboratory', credits: 1.5, grade: 10 }
    ],
    6: [
      { name: 'Object Oriented Analysis and Design', credits: 3, grade: 10 },
      { name: 'Embedded Systems and IOT', credits: 4, grade: 10 },
      { name: 'Cloud Computing', credits: 3, grade: 10 },
      { name: 'Professional Elective III', credits: 3, grade: 10 },
      { name: 'Professional Elective IV', credits: 3, grade: 10 },
      { name: 'Open Elective I', credits: 3, grade: 10 },
      { name: 'Mobile Application Development Lab', credits: 1.5, grade: 10 }
    ],
    7: [
      { name: 'Human Values and Ethics', credits: 2, grade: 10 },
      { name: 'Professional Elective V', credits: 3, grade: 10 },
      { name: 'Professional Elective VI', credits: 3, grade: 10 },
      { name: 'Open Elective II', credits: 3, grade: 10 },
      { name: 'Open Elective III', credits: 3, grade: 10 },
      { name: 'Summer Internship', credits: 2, grade: 10 },
      { name: 'Project Work I', credits: 3, grade: 10 }
    ],
    8: [
      { name: 'Professional Elective VII', credits: 3, grade: 10 },
      { name: 'Open Elective IV', credits: 3, grade: 10 },
      { name: 'Project Work II', credits: 7, grade: 10 }
    ]
  },
  'IT': {
    1: COMMON_SEM1,
    2: [
      ...COMMON_SEM2,
      { name: 'Physics for Information Science', credits: 3, grade: 10 },
      { name: 'Programming in C', credits: 3, grade: 10 },
      { name: 'Information Technology Laboratory', credits: 1.5, grade: 10 }
    ],
    3: [
      { name: 'Discrete Mathematics', credits: 4, grade: 10 },
      { name: 'Data Structures', credits: 3, grade: 10 },
      { name: 'Digital Principles and Computer Organization', credits: 4, grade: 10 },
      { name: 'Object Oriented Programming', credits: 3, grade: 10 },
      { name: 'Data Structures Laboratory', credits: 1.5, grade: 10 }
    ],
    4: [
      { name: 'Theory of Computation', credits: 3, grade: 10 },
      { name: 'Operating Systems', credits: 3, grade: 10 },
      { name: 'Database Management Systems', credits: 3, grade: 10 },
      { name: 'Algorithms', credits: 4, grade: 10 },
      { name: 'Java Programming', credits: 3, grade: 10 },
      { name: 'DBMS Laboratory', credits: 1.5, grade: 10 }
    ],
    5: [
      { name: 'Computer Networks', credits: 3, grade: 10 },
      { name: 'Web Technologies', credits: 3, grade: 10 },
      { name: 'Professional Elective I', credits: 3, grade: 10 },
      { name: 'Professional Elective II', credits: 3, grade: 10 },
      { name: 'Web Technologies Laboratory', credits: 1.5, grade: 10 }
    ],
    6: [
      { name: 'Cloud Computing', credits: 3, grade: 10 },
      { name: 'Machine Learning', credits: 4, grade: 10 },
      { name: 'Professional Elective III', credits: 3, grade: 10 },
      { name: 'Open Elective I', credits: 3, grade: 10 },
      { name: 'Cloud Computing Laboratory', credits: 1.5, grade: 10 }
    ],
    7: [
      { name: 'Cryptography and Network Security', credits: 3, grade: 10 },
      { name: 'Professional Elective IV', credits: 3, grade: 10 },
      { name: 'Open Elective II', credits: 3, grade: 10 },
      { name: 'Project Work I', credits: 3, grade: 10 }
    ],
    8: [
      { name: 'Project Work II', credits: 7, grade: 10 }
    ]
  },
  'AI&DS': {
    1: COMMON_SEM1,
    2: [
      ...COMMON_SEM2,
      { name: 'Physics for Information Science', credits: 3, grade: 10 },
      { name: 'Programming in C', credits: 3, grade: 10 },
      { name: 'Information Technology Laboratory', credits: 1.5, grade: 10 }
    ],
    3: [
      { name: 'Discrete Mathematics', credits: 4, grade: 10 },
      { name: 'Data Structures', credits: 3, grade: 10 },
      { name: 'Foundations of Data Science', credits: 3, grade: 10 },
      { name: 'Artificial Intelligence I', credits: 3, grade: 10 },
      { name: 'Data Structures Laboratory', credits: 1.5, grade: 10 }
    ],
    4: [
      { name: 'Probability and Statistics', credits: 4, grade: 10 },
      { name: 'Database Management Systems', credits: 3, grade: 10 },
      { name: 'Design and Analysis of Algorithms', credits: 4, grade: 10 },
      { name: 'Machine Learning I', credits: 4, grade: 10 },
      { name: 'DBMS Laboratory', credits: 1.5, grade: 10 }
    ],
    5: [
      { name: 'Computer Networks', credits: 3, grade: 10 },
      { name: 'Artificial Intelligence II', credits: 4, grade: 10 },
      { name: 'Data Analytics', credits: 3, grade: 10 },
      { name: 'Professional Elective I', credits: 3, grade: 10 },
      { name: 'Networks Laboratory', credits: 1.5, grade: 10 }
    ],
    6: [
      { name: 'Big Data Analytics', credits: 3, grade: 10 },
      { name: 'Deep Learning', credits: 4, grade: 10 },
      { name: 'Professional Elective II', credits: 3, grade: 10 },
      { name: 'Open Elective I', credits: 3, grade: 10 },
      { name: 'Analytics Laboratory', credits: 1.5, grade: 10 }
    ],
    7: [
      { name: 'Human Values and Ethics', credits: 2, grade: 10 },
      { name: 'Open Elective II', credits: 3, grade: 10 },
      { name: 'Project Work I', credits: 3, grade: 10 }
    ],
    8: [
      { name: 'Project Work II', credits: 7, grade: 10 }
    ]
  },
  'MECH': {
    1: COMMON_SEM1,
    2: [
      ...COMMON_SEM2,
      { name: 'Material Science', credits: 3, grade: 10 },
      { name: 'Engineering Mechanics', credits: 4, grade: 10 },
      { name: 'Basic Mechanical Engineering', credits: 3, grade: 10 }
    ],
    3: [
      { name: 'Partial Differential Equations', credits: 4, grade: 10 },
      { name: 'Engineering Thermodynamics', credits: 3, grade: 10 },
      { name: 'Fluid Mechanics and Machinery', credits: 4, grade: 10 },
      { name: 'Manufacturing Technology I', credits: 3, grade: 10 },
      { name: 'Electrical Drives and Control', credits: 3, grade: 10 },
      { name: 'Manufacturing Technology Laboratory I', credits: 1.5, grade: 10 }
    ],
    4: [
      { name: 'Strength of Materials', credits: 3, grade: 10 },
      { name: 'Applied Thermodynamics', credits: 4, grade: 10 },
      { name: 'Manufacturing Technology II', credits: 3, grade: 10 },
      { name: 'Kinematics of Machinery', credits: 3, grade: 10 },
      { name: 'Strength of Materials and Fluid Mechanics Lab', credits: 1.5, grade: 10 }
    ],
    5: [
      { name: 'Design of Machine Elements', credits: 4, grade: 10 },
      { name: 'Heat and Mass Transfer', credits: 4, grade: 10 },
      { name: 'Dynamics of Machinery', credits: 3, grade: 10 },
      { name: 'Professional Elective I', credits: 3, grade: 10 },
      { name: 'Thermal Engineering Laboratory', credits: 1.5, grade: 10 }
    ],
    6: [
      { name: 'Design of Transmission Systems', credits: 4, grade: 10 },
      { name: 'Metrology and Measurements', credits: 3, grade: 10 },
      { name: 'Finite Element Analysis', credits: 3, grade: 10 },
      { name: 'Professional Elective II', credits: 3, grade: 10 },
      { name: 'Dynamics Laboratory', credits: 1.5, grade: 10 }
    ],
    7: [
      { name: 'Mechatronics', credits: 3, grade: 10 },
      { name: 'Project Work I', credits: 3, grade: 10 }
    ],
    8: [
      { name: 'Project Work II', credits: 7, grade: 10 }
    ]
  },
  'CIVIL': {
    1: COMMON_SEM1,
    2: [
      ...COMMON_SEM2,
      { name: 'Engineering Mechanics', credits: 4, grade: 10 },
      { name: 'Physics for Civil Engineering', credits: 3, grade: 10 },
      { name: 'Construction Materials Laboratory', credits: 1.5, grade: 10 }
    ],
    3: [
      { name: 'Transforms and Partial Differential Equations', credits: 4, grade: 10 },
      { name: 'Strength of Materials I', credits: 3, grade: 10 },
      { name: 'Fluid Mechanics', credits: 3, grade: 10 },
      { name: 'Surveying', credits: 3, grade: 10 },
      { name: 'Engineering Geology', credits: 3, grade: 10 },
      { name: 'Surveying Laboratory', credits: 1.5, grade: 10 }
    ],
    4: [
      { name: 'Strength of Materials II', credits: 3, grade: 10 },
      { name: 'Applied Hydraulic Engineering', credits: 3, grade: 10 },
      { name: 'Concrete Technology', credits: 3, grade: 10 },
      { name: 'Soil Mechanics', credits: 3, grade: 10 },
      { name: 'Hydraulic Engineering Laboratory', credits: 1.5, grade: 10 }
    ],
    5: [
      { name: 'Design of Reinforced Concrete Elements', credits: 4, grade: 10 },
      { name: 'Structural Analysis I', credits: 3, grade: 10 },
      { name: 'Foundation Engineering', credits: 3, grade: 10 },
      { name: 'Professional Elective I', credits: 3, grade: 10 },
      { name: 'Soil Mechanics Laboratory', credits: 1.5, grade: 10 }
    ],
    6: [
      { name: 'Design of Steel Structural Elements', credits: 4, grade: 10 },
      { name: 'Structural Analysis II', credits: 3, grade: 10 },
      { name: 'Professional Elective II', credits: 3, grade: 10 },
      { name: 'Open Elective I', credits: 3, grade: 10 },
      { name: 'Concrete and Highway Engineering Laboratory', credits: 1.5, grade: 10 }
    ],
    7: [
      { name: 'Estimation and Costing', credits: 3, grade: 10 },
      { name: 'Project Work I', credits: 3, grade: 10 }
    ],
    8: [
      { name: 'Project Work II', credits: 7, grade: 10 }
    ]
  }
};

const Calculator: React.FC = () => {
  const [dept, setDept] = useState<string>('CSE');
  const [activeSem, setActiveSem] = useState<number>(1);
  const [academicData, setAcademicData] = useState<Record<number, Subject[]>>(() => {
    return { 1: CURRICULUM['CSE'][1] };
  });

  const loadCurriculum = (targetSem: number, targetDept?: string) => {
    const currentDept = targetDept || dept;
    if (CURRICULUM[currentDept] && CURRICULUM[currentDept][targetSem]) {
      setAcademicData(prev => ({
        ...prev,
        [targetSem]: [...CURRICULUM[currentDept][targetSem]]
      }));
    } else {
      setAcademicData(prev => ({
        ...prev,
        [targetSem]: [{ name: 'New Subject', credits: 3, grade: 10 }]
      }));
    }
    setActiveSem(targetSem);
  };

  const handleDeptChange = (newDept: string) => {
    setDept(newDept);
    const initialSemData = CURRICULUM[newDept] ? [...CURRICULUM[newDept][1]] : [];
    setAcademicData({ 1: initialSemData });
    setActiveSem(1);
  };

  const updateSubject = (semId: number, index: number, field: keyof Subject, value: any) => {
    const newData = { ...academicData };
    const subjects = [...newData[semId]];
    subjects[index] = { ...subjects[index], [field]: value };
    newData[semId] = subjects;
    setAcademicData(newData);
  };

  const addSubject = (semId: number) => {
    const newData = { ...academicData };
    newData[semId] = [...newData[semId], { name: 'Elective/Professional Course', credits: 3, grade: 10 }];
    setAcademicData(newData);
  };

  const removeSubject = (semId: number, index: number) => {
    const newData = { ...academicData };
    if (newData[semId].length > 1) {
      newData[semId] = newData[semId].filter((_, i) => i !== index);
      setAcademicData(newData);
    }
  };

  const calculateSGPA = (semId: number) => {
    const subjects = academicData[semId] || [];
    const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
    const weightedSum = subjects.reduce((sum, s) => sum + (s.credits * s.grade), 0);
    return totalCredits === 0 ? 0 : (weightedSum / totalCredits).toFixed(2);
  };

  const calculateCGPA = useMemo(() => {
    let totalWeightedPoints = 0;
    let totalCredits = 0;
    
    Object.keys(academicData).forEach(semKey => {
      const subjects = academicData[parseInt(semKey)];
      subjects.forEach(s => {
        totalWeightedPoints += (s.credits * s.grade);
        totalCredits += s.credits;
      });
    });

    return totalCredits === 0 ? '0.00' : (totalWeightedPoints / totalCredits).toFixed(2);
  }, [academicData]);

  const currentSubjects = academicData[activeSem] || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
      
      {/* Dynamic Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 opacity-5 group-hover:rotate-12 transition-transform duration-1000">
             <CalcIcon size={240} />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                <GraduationCap size={24} />
              </div>
              <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Institutional CGPA Suite</h2>
            </div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em] max-w-md">Regulation 2021 Enterprise Analytics</p>
          </div>
          
          <div className="mt-12 flex flex-wrap gap-10">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Cumulative Grade Point</span>
              <span className="text-6xl font-black text-blue-600 tracking-tighter">{calculateCGPA}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Active Term (SGPA)</span>
              <span className="text-6xl font-black text-gray-900 tracking-tighter">{calculateSGPA(activeSem)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-gray-900 p-10 rounded-[3rem] shadow-2xl flex flex-col justify-center">
            <label className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-4 block">Select Department</label>
            <div className="relative">
              <select 
                value={dept} 
                onChange={(e) => handleDeptChange(e.target.value)}
                className="w-full bg-white/10 border border-white/20 text-white p-5 rounded-2xl text-sm font-black uppercase outline-none focus:ring-4 focus:ring-blue-500/20 transition-all cursor-pointer appearance-none pr-12"
              >
                {Object.keys(CURRICULUM).map(d => (
                  <option key={d} value={d} className="bg-gray-900 text-white">{d} Engineering</option>
                ))}
              </select>
              <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            </div>
            <div className="mt-10 flex items-center gap-4 text-white/60">
               <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
                 <Award size={24} className="text-blue-400" />
               </div>
               <div>
                  <p className="text-[9px] font-black uppercase tracking-widest">Grading Scale</p>
                  <p className="text-xs font-bold text-white uppercase">Anna University 10-Pt</p>
               </div>
            </div>
        </div>
      </div>

      {/* Semester Track */}
      <div className="flex gap-2 p-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
          <button
            key={num}
            onClick={() => loadCurriculum(num)}
            className={`flex-1 min-w-[120px] py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all relative ${activeSem === num ? 'bg-blue-600 text-white shadow-xl' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'}`}
          >
            {activeSem === num && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping"></span>
            )}
            Semester {num}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-50">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-4 uppercase tracking-tight">
                <BookOpen className="text-blue-600" /> Academic Registry <span className="text-gray-300 ml-2">S{activeSem}</span>
              </h3>
              <button 
                onClick={() => addSubject(activeSem)}
                className="px-8 py-3.5 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl flex items-center gap-3"
              >
                <Plus size={16} /> Course
              </button>
            </div>

            <div className="space-y-4">
              {currentSubjects.length > 0 ? currentSubjects.map((sub, idx) => (
                <div key={idx} className="group flex flex-col md:flex-row items-center gap-6 p-6 rounded-[2.5rem] border border-gray-100 bg-gray-50/30 hover:bg-white hover:shadow-2xl hover:border-blue-100 transition-all">
                  <div className="flex-1 w-full">
                    <input 
                      type="text" 
                      value={sub.name} 
                      onChange={(e) => updateSubject(activeSem, idx, 'name', e.target.value)}
                      className="w-full bg-transparent font-black text-sm text-gray-900 uppercase tracking-tighter outline-none placeholder-gray-300"
                      placeholder="Course Name"
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{dept} Core Subject</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 shrink-0 w-full md:w-auto">
                    <div className="flex-1 md:flex-none">
                      <label className="text-[8px] font-black text-gray-400 uppercase block mb-1.5 ml-1">Credits</label>
                      <input 
                        type="number" 
                        step="0.5"
                        value={sub.credits} 
                        onChange={(e) => updateSubject(activeSem, idx, 'credits', parseFloat(e.target.value) || 0)}
                        className="w-full md:w-20 bg-white border border-gray-100 p-4 rounded-2xl text-center font-black text-xs outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
                      />
                    </div>
                    
                    <div className="flex-1 md:flex-none">
                      <label className="text-[8px] font-black text-gray-400 uppercase block mb-1.5 ml-1">Grade</label>
                      <div className="relative">
                        <select 
                          value={sub.grade}
                          onChange={(e) => updateSubject(activeSem, idx, 'grade', parseInt(e.target.value))}
                          className="w-full md:w-24 bg-white border border-gray-100 p-4 rounded-2xl text-center font-black text-xs outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm cursor-pointer appearance-none"
                        >
                          <option value={10}>O</option>
                          <option value={9}>A+</option>
                          <option value={8}>A</option>
                          <option value={7}>B+</option>
                          <option value={6}>B</option>
                          <option value={5}>C</option>
                          <option value={0}>U / RA</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
                      </div>
                    </div>

                    <button 
                      onClick={() => removeSubject(activeSem, idx)}
                      className="p-4 text-red-100 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-[3rem]">
                   <BookOpen className="mx-auto text-gray-100 mb-6" size={64} />
                   <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No curriculum loaded</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-indigo-900 p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
            <h4 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-3">
              <FileCheck size={24} className="text-blue-400" /> Evaluation Table
            </h4>
            <div className="space-y-3">
              {[
                { l: 'Outstanding', g: 'O', v: '10' },
                { l: 'Excellent', g: 'A+', v: '9' },
                { l: 'Very Good', g: 'A', v: '8' },
                { l: 'Good', g: 'B+', v: '7' },
                { l: 'Average', g: 'B', v: '6' },
                { l: 'Satisfactory', g: 'C', v: '5' }
              ].map(item => (
                <div key={item.l} className="flex justify-between items-center p-4 rounded-3xl bg-white/5 border border-white/5">
                  <div>
                    <span className="text-[9px] font-black text-blue-300 uppercase block tracking-widest">{item.l}</span>
                    <span className="text-xs font-bold">{item.g} Grade</span>
                  </div>
                  <span className="text-xl font-black">{item.v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-sm">
             <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                  <BarChart3 size={28} />
                </div>
                <div>
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Performance</h4>
                   <p className="text-xl font-black text-gray-900 uppercase tracking-tight">Strategy Lab</p>
                </div>
             </div>
             <p className="text-xs text-gray-500 font-bold leading-relaxed mb-10 uppercase tracking-tighter">
               Total Credits: <span className="text-blue-600">{(Object.values(academicData).flat() as Subject[]).reduce((acc, s) => acc + (s.credits || 0), 0)}</span>.
             </p>
             <button 
              onClick={() => handleDeptChange(dept)}
              className="w-full py-5 bg-gray-50 text-gray-400 rounded-[2rem] text-[10px] font-black uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all flex items-center justify-center gap-3"
             >
               <RefreshCcw size={16} /> Decommission Records
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
