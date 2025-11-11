import { Component } from 'react';
import React from 'react';
import { Button, View } from 'react-native';
import { Log } from '../Log';
import { Env } from '../../../config';

interface EnvSelectProps {
    onSelect: (env: Env) => void;
    exit: () => void;
}

const l = new Log('components.EnvSelect');

export class EnvSelect extends Component<EnvSelectProps> {
    private onSelect: (env: Env) => void;
    private exit: () => void;

    public constructor(props: EnvSelectProps) {
        super(props);
        this.onSelect = props.onSelect;
        this.exit = props.exit;
        this.onClickBtn = this.onClickBtn.bind(this);
        this.onClickExit = this.onClickExit.bind(this);
    }

    public onClickBtn(env: Env) {
        this.onSelect(env);
    }

    public onClickExit() {
        this.exit();
    }

    public componentDidMount() {
        l.log('componentDidMount');
    }

    public componentWillUnmount() {
        l.log('componentWillUnmount');
    }

    public render() {
        l.log('render');
        return (
            <View style={{
                backgroundColor: '#000000',
                flex: 1,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 30
            }}>
                <Button title="开发测试" onPress={() => this.onClickBtn('dev')}></Button>
                <View style={{ height: 30 }}></View>
                <Button title="预生产环境" onPress={() => this.onClickBtn('pre')}></Button>
                <View style={{ height: 30 }}></View>
                <Button title="生产环境" onPress={() => this.onClickBtn('prod')}></Button>
                <View style={{ height: 30 }}></View>
                <Button title="退出" onPress={this.onClickExit}></Button>
            </View>
        );
    }
}
