import { ChangeDisplay, ChangeVolume } from './DrumMachineTypes'

export interface PropTypes {
    power: boolean
    volume: number
    display: string
    changeVolume: ChangeVolume
    changeDisplay: ChangeDisplay
    changePower: (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void
}
