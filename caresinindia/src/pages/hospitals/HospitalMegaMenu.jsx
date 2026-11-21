import { ChevronRight } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import { useHospitals } from '../../services/dataService';

const DEFAULT_REGIONAL_TREE = {
  'North India': {
    Delhi: [
      { id: 'fortis-cancer-institute-defence-colony', name: 'Fortis Cancer Institute, Defence Colony' },
      { id: 'fortis-escorts-okhla-delhi', name: 'Fortis Escorts Heart Institute, Okhla' },
      { id: 'fortis-vasant-kunj-delhi', name: 'Fortis Flt Lt Rajan Dhall Hospital, Vasant Kunj' },
      { id: 'fortis-shalimar-bagh-delhi', name: 'Fortis Hospital, Shalimar Bagh, New Delhi' },
      { id: 'fortis-la-femme-delhi', name: 'Fortis La Femme, Greater Kailash II, New Delhi' },
    ],
    Punjab: [
      { id: 'fortis-hospital-mohali', name: 'Fortis Hospital, Mohali' },
      { id: 'fortis-hospital-ludhiana', name: 'Fortis Hospital, Ludhiana' },
      { id: 'fortis-escorts-amritsar', name: 'Fortis Escorts Hospital, Amritsar' },
    ],
    Haryana: [
      { id: 'fortis-fmri-gurugram', name: 'Fortis Memorial Research Institute, Gurugram' },
      { id: 'fortis-hospital-faridabad', name: 'Fortis Escorts Hospital, Faridabad' },
      { id: 'fortis-hospital-manesar', name: 'Fortis Hospital, Manesar' },
    ],
    Rajasthan: [
      { id: 'fortis-hospital-jaipur', name: 'Fortis Escorts Hospital, Jaipur' },
    ],
    'Uttar Pradesh': [
      { id: 'fortis-hospital-noida', name: 'Fortis Hospital, Sector 62, Noida' },
      { id: 'fortis-hospital-greater-noida', name: 'Fortis Hospital, Greater Noida' },
    ],
  },
  'East India': {
    'West Bengal': [
      { id: 'fortis-anandapur-kolkata', name: 'Fortis Hospital, Anandapur, Kolkata' },
      { id: 'fortis-medical-centre-kolkata', name: 'Fortis Medical Centre, Minto Park, Kolkata' },
    ],
    Odisha: [
      { id: 'fortis-hospital-bhubaneswar', name: 'Fortis Hospital, Bhubaneswar' },
    ],
  },
  'South India': {
    Karnataka: [
      { id: 'fortis-bannerghatta-bengaluru', name: 'Fortis Hospital, Bannerghatta Road, Bengaluru' },
      { id: 'fortis-cunningham-bengaluru', name: 'Fortis Hospital, Cunningham Road, Bengaluru' },
      { id: 'fortis-nagarbhavi-bengaluru', name: 'Fortis Hospital, Nagarbhavi, Bengaluru' },
      { id: 'fortis-rajajinagar-bengaluru', name: 'Fortis Hospital, Rajajinagar, Bengaluru' },
    ],
    'Tamil Nadu': [
      { id: 'fortis-malar-chennai', name: 'Fortis Malar Hospital, Adyar, Chennai' },
      { id: 'fortis-arun-chennai', name: 'Fortis Hospital, Vadapalani, Chennai' },
    ],
  },
  'West India': {
    Maharashtra: [
      { id: 'fortis-mulund-mumbai', name: 'Fortis Hospital, Mulund, Mumbai' },
      { id: 'fortis-hiranandani-vashi', name: 'Fortis Hiranandani Hospital, Vashi, Navi Mumbai' },
      { id: 'fortis-kalyan-mumbai', name: 'Fortis Hospital, Kalyan, Mumbai' },
    ],
  },
};

const HospitalMegaMenu = ({ onClose }) => {
  const { metadata } = useHospitals();
  const regionalTree =
    metadata?.regionalHospitalsTree && Object.keys(metadata.regionalHospitalsTree).length > 0
      ? metadata.regionalHospitalsTree
      : DEFAULT_REGIONAL_TREE;

  const regions = Object.keys(regionalTree);
  const [activeRegion, setActiveRegion] = useState(regions[0] || 'North India');

  const states = Object.keys(regionalTree[activeRegion] || {});
  const [activeState, setActiveState] = useState(states[0] || 'Delhi');

  // If activeState is not in current activeRegion states, reset to first state
  const currentStates = Object.keys(regionalTree[activeRegion] || {});
  const safeState = currentStates.includes(activeState) ? activeState : currentStates[0];

  const currentHospitals =
    (regionalTree[activeRegion] && regionalTree[activeRegion][safeState]) || [];

  return (
    <div className="w-full md:w-[920px] lg:w-[1100px] xl:w-[1200px] max-w-[96vw] overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl animate-fadeIn">
      {/* Top Region Tabs: North India, East India, South India, West India */}
      <div className="flex flex-wrap items-center border-b border-slate-200 px-6 sm:px-8 pt-4 gap-4 sm:gap-10">
        {regions.map((region) => (
          <button
            key={region}
            type="button"
            onClick={() => {
              setActiveRegion(region);
              const firstState = Object.keys(regionalTree[region] || {})[0];
              if (firstState) setActiveState(firstState);
            }}
            className={`pb-3 text-sm sm:text-base font-extrabold transition-colors relative ${
              activeRegion === region
                ? 'text-[#e05638] border-b-2 border-[#e05638]'
                : 'text-slate-700 hover:text-[#e05638]'
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      {/* Body: Left States list & Right Hospitals list */}
      <div className="flex flex-col sm:flex-row min-h-[340px]">
        {/* Left States Column */}
        <div className="w-full sm:w-56 lg:w-64 bg-slate-50/70 p-4 border-b sm:border-b-0 sm:border-r border-slate-100 space-y-1.5 shrink-0">
          {currentStates.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setActiveState(st)}
              className={`w-full rounded-xl px-4 py-2.5 text-left text-xs sm:text-sm font-bold transition ${
                safeState === st
                  ? 'bg-[#fceae6] text-[#b9381e]'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Right Hospitals Grid / List */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto max-h-[420px]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {currentHospitals.map((hosp) => (
              <Link
                key={hosp.id}
                to={`/hospital/${hosp.id}`}
                onClick={onClose}
                className="group flex items-start justify-between rounded-xl border border-slate-100 bg-white p-3 text-xs font-semibold text-slate-800 transition hover:border-[#e05638]/40 hover:bg-[#fceae6]/50 hover:text-[#b9381e] shadow-2xs"
              >
                <span className="leading-snug pr-2 line-clamp-2">{hosp.name}</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#b9381e] shrink-0 mt-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalMegaMenu;
