import './AppLoader.css';
import SaplingAnimated from '../../assets/animated/cube-loader.webm';

// loader at the start of the application
const AppLoader = () => {
    return (
        <div className="app-loader">
            <video src={SaplingAnimated} autoPlay loop muted playsInline className="app-loader-video" />
        </div>
    );
};

export default AppLoader;
