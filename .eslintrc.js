module.exports = {
    root: true,
    extends: ['plugin:@typescript-eslint/recommended', 'koot'],
    plugins: ['react', 'orion-os'],
    rules: {
        'semi': [1, 'always'],
        'orion-os/lifecycle-no-arrow-function': 'error',
        'orion-os/render-with-arrow-function': 'warn',
        'orion-os/timer-clear': 'error',
        'orion-os/listener-remove': [
            'error',
            'always',
            [{
                obj: 'DeviceEventEmitter',
                add: 'addListener',
                remove: 'removeListener',
                assignRemove: 'remove'
            },
                {
                    obj: 'DataCenterUtils.getInstance',
                    add: 'registerListener',
                    remove: 'unRegisterListener'
                },
                {
                    superClass: 'TextListener',
                    assignRemove: 'removeListener'
                },
            ]
        ],
        'orion-os/super-method': [
            'error',
            'always',
            [{
                superClass: 'BaseComponent',
                methods: [
                    'constructor',
                    'componentDidMount',
                    'componentWillUnmount'
                ]
            }]
        ],
        'orion-os/autorun-remove': 'error'
    }

};
