export interface TypeState {
    value: boolean;
    status: string;
    msg: string;
}

export interface TypeErr {
    result: number;
    errmsg: string;
}

export class StatusInfo {
    public id: number;
    public event: string;
    public type: string;
    public obj: number | TypeState | TypeErr | undefined;

    public constructor(
        id: number,
        type: string,
        obj?: number | TypeState | TypeErr
    ) {
        this.id = id;
        this.event = 'status_process_state';
        this.type = type;
        this.obj = obj;
    }

    private _isTypeState(object: any): object is TypeState {
        return 'value' in object;
    }

    public toObject = (): any => {
        if (typeof (this.obj) === 'undefined') {
            return {
                event: this.event,
                data: {
                    reqId: this.id,
                    type: this.type
                }
            };
        } else if (typeof (this.obj) === 'number') {
            return {
                event: this.event,
                data: {
                    reqId: this.id,
                    type: this.type,
                    result: this.obj
                }
            };
        } else if (this._isTypeState(this.obj)) {
            return {
                event: this.event,
                data: {
                    reqId: this.id,
                    type: this.type,
                    value: this.obj.value,
                    status: this.obj.status,
                    msg: this.obj.msg
                }
            };
        } else {
            return {
                event: this.event,
                data: {
                    reqId: this.id,
                    type: this.type,
                    result: this.obj.result,
                    errmsg: this.obj.errmsg
                }
            };
        }
    };
}
