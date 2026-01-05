import {defineConfig, presetWind4} from 'unocss'
import presetIcons from '@unocss/preset-icons'

export default defineConfig({
    presets: [
        presetWind4({
            preflights: {
                property: false,
                parent: {
                    selector: ':where(:host, *, ::before, ::after)',
                }
            }
        }),
        presetIcons({
            scale: 1.2,
            warn: true,
        }),

    ]
})