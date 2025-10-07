import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/store';
import { UrlParams } from '../utils/constants/routeConstants';
import { useParams } from 'react-router-dom';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

type Params = {
    [UrlParams.PRODUCT_DEFINITION_ID]?: string;
};
export const useAppParams = () => {
    return useParams<Params>;
};
