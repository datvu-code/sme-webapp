import { useEffect, useState } from "react";
import axios from "axios";

export async function getAllCubes() {
	try {
		let jwt = localStorage.getItem("jwt") || "";
		const res = await axios.get(`${process.env.REACT_APP_SEMANTIC_ENDPOINT}/meta`, {
			headers: {
				Authorization: `Bearer ${jwt}`,
			},
			isSemantic: true,
		});
		return res.data?.cubes || [];
	} catch (error) {
		console.error("Error fetching Cube metadata:", error);
		throw error;
	}
}

export function useCubeMeta() {
	const [allCubes, setAllCubes] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		let mounted = true;

		async function fetchCubes() {
			setLoading(true);
			try {
				const cubes = await getAllCubes();
				if (mounted) {
					setAllCubes(cubes);
				}
			} catch (err) {
				if (mounted) {
					setError(err);
				}
			} finally {
				if (mounted) {
					setLoading(false);
				}
			}
		}

		fetchCubes();

		return () => {
			mounted = false;
		};
	}, []);

	return { allCubes, loading, error };
}
export function useCubeQueryCustom(query, options = { method: "POST" }) {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		if (!query) {
			setData(null);
			setError(null);
			setLoading(false);
			return;
		}
		const fetchData = async () => {
			setLoading(true);
			setError(null);
			try {
				let response;
				let jwt = localStorage.getItem("jwt") || "";
				if (!!jwt) {
					response = await axios.post(
						`${process.env.REACT_APP_SEMANTIC_ENDPOINT}/load`,
						{ 
							query, 
						},
						{
							isSemantic: true,
							headers: {
							  Authorization: `Bearer ${jwt}`,
							}
						  }
					);
					setData(response.data);
				}
			} catch (err) {
				setError(err);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [JSON.stringify(query), options.method]);

	return { data, loading, error };
}
