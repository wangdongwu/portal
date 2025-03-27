export class EventInfo {
    public event: string;
    public value: string;

    public constructor(
        event: string,
        value: string
    ) {
        this.event = event;
        this.value = '';
    }

    public toObject = (): any => {
        return {
            event: 'full_control_event',
            data: {
                event: this.event,
                value: this.value
            }
        };
    };
}
