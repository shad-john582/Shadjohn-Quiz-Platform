import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";

const pageNames: Record<string, string> = {
  "/help": "Help Center",
  "/about": "About Us",
  "/contact": "Contact Us",
  "/learn-more-topic": "Learn More",
};

const PlaceholderPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle =
    pageNames[location.pathname] ?? "Page Coming Soon";

  const handleGoBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <section className="placeholder-page">
      <div className="placeholder-card">
        <Construction size={55} />

        <h1>{pageTitle}</h1>

        <p>
          We are currently building this section of QuizPlatform. It will be
          available soon.
        </p>

        <button onClick={handleGoBack} className="primary-btn">
          <ArrowLeft size={18} />
          Go Back
        </button>
      </div>
    </section>
  );
};

export default PlaceholderPage;
