import BaseEmmitterService from "../../shared/services/EmmitterService";
import type { EventContract } from '../contracts/emmitter.ts';

export default class EmmitterService extends BaseEmmitterService<EventContract> {}
