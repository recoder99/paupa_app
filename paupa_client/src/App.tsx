import './App.css'
import '@mantine/core/styles.css';
import Auth from './components/Auth.tsx'
import {MantineProvider} from '@mantine/core'


function App() {

  return (
    <MantineProvider>
      <Auth />
    </MantineProvider>
  )
}

export default App
