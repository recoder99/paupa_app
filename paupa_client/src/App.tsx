import './App.css'
import '@mantine/core/styles.css';
import {MantineProvider} from '@mantine/core'
import MainAppShell from './components/MainAppShell.tsx';


function App() {

  return (
    <MantineProvider>
      <MainAppShell />
    </MantineProvider>
  )
}

export default App
