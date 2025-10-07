/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                'app-light-beige': '#e9decc5c',
                'app-brown': '#a2613f',
                'app-primary': 'rgb(48, 48, 48)',
                'app-transparent': '#bfc1c57a',
                'app-highlight': '#989898ad',
                'app-highlight-light': '#f0f0f0',
            },
            fontFamily: {
                comic: ['Bungee Shade', 'mono'],
                paint: ['Love Ya Like A Sister', 'sans-serif'],
            },
        },
    },
    // corePlugins: {
    //     preflight: false,
    // },
    plugins: [],
};
