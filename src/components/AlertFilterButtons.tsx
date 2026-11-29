export interface AlertSummary {
  id: number;
  name: string;
  _count?: {
    matches?: number;
  };
}

interface AlertFilterButtonsProps {
  alerts?: AlertSummary[];
  selectedAlertId: string;
  onSelectAlert: (id: string) => void;
  totalCount?: number;
  className?: string;
}

function AlertFilterButtons({
  alerts = [],
  selectedAlertId,
  onSelectAlert,
  totalCount = 0,
  className = "",
}: AlertFilterButtonsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <button
        onClick={() => onSelectAlert("all")}
        className={`px-4 py-2 text-sm font-medium transition ${
          selectedAlertId === "all"
            ? "bg-blue-600 text-white shadow-sm"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        Wszystkie {totalCount > 0 && `(${totalCount})`}
      </button>
      {alerts.map((alert) => (
        <button
          key={alert.id}
          onClick={() => onSelectAlert(alert.id.toString())}
          className={`px-4 py-2 text-sm font-medium transition ${
            selectedAlertId === alert.id.toString()
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {alert.name}{" "}
          {alert._count?.matches !== undefined && `(${alert._count.matches})`}
        </button>
      ))}
    </div>
  );
}

export default AlertFilterButtons;
