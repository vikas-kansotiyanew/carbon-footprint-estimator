import Joi from 'joi';

export const estimateSchema = Joi.object({
  dish: Joi.string().min(1).max(200).required()
});

export const validateEstimateRequest = (data: any) => {
  return estimateSchema.validate(data);
};