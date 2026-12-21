import { Route, Routes } from 'react-router';
import Header from './components/Header';
import Home from './containers/Home';
import Match from './containers/Match';
import CreateSongs from './containers/CreateSongs';
import NotFound from './containers/NotFound';
import ResetData from './components/ResetData';

const App = () => (
  <div>
      <Header />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="match" element={<Match />} />
          <Route path="createsong" element={<CreateSongs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <ResetData />
  </div>
);

export default App;
