import {defineConfig, presetWind4} from 'unocss'


export default defineConfig({
    presets: [
        presetWind4({
            preflights: {
                property: false,
                parent: {
                    selector: ':where(:host, *, ::before, ::after)',
                }
            }
        })
    ]
})