
import "./Brand.css";
import cpayIcon from "./assets/cpay-icon.png";

function Brand() {
    return (
        <div className="cpay-brand">
            <img
                src={cpayIcon}
                alt="CPAY Logo"
                className="cpay-brand-icon"
            />

            <span
                className="cpay-brand-name"
                style={{
                    fontWeight: 800,
                    letterSpacing: "-0.04em"
                }}
            >
                PAY
            </span>
        </div>
    );
}

export default Brand;
