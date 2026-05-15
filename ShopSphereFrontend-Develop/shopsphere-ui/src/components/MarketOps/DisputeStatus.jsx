import React from "react";

const DisputeStatus = ({ status }) => {
  const getStatusStyles = (status) => {
    switch (status) {
      case "Open":
        return "bg-red-600 text-white";
      case "Responded":
        return "bg-blue-500 text-white";
      default:
        return "bg-emerald-500 text-white";
    }
  };

  return (
    <span
      className={`text-[8px] font-black px-1.5 py-0.5 rounded italic uppercase ${getStatusStyles(status)}`}
    >
      {status}
    </span>
  );
};

export default DisputeStatus;
