import BackgroundSquares from "../components/BackgroundSquares";
import Dashboard from "../components/Dashboard";

export default function Page() {
  return (
    <>
      <BackgroundSquares />
      <div className="container">
        <Dashboard />
      </div>
    </>
  );
}
