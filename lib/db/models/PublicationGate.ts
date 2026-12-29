import mongoose, { Schema } from "mongoose";
interface Gate {
	_id: string;
	epoch: number;
}
const schema = new Schema<Gate>(
	{
		_id: { type: String, required: true },
		epoch: { type: Number, required: true },
	},
	{ autoCreate: false, autoIndex: false },
);
export default (mongoose.models.PublicationGate as mongoose.Model<Gate>) ||
	mongoose.model<Gate>("PublicationGate", schema);
