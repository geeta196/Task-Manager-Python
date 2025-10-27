import './App.css';
import TaskApp from './Component/TaskApp'; // ✅ import the child component

function App() {
  return (
    <div className="App">
      <TaskApp/> {/* ✅ render the imported component */}
    </div>
  );
}

export default App;
