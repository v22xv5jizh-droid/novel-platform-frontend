import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, UserIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

const CharacterListPage = () => {
  const { novelId } = useParams();
  const [novel, setNovel] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 獲取小說資訊
        const novelResponse = await axios.get(`/api/novels/${novelId}`);
        setNovel(novelResponse.data);

        // 獲取角色列表
        const charactersResponse = await axios.get(`/api/novels/${novelId}/characters`);
        setCharacters(charactersResponse.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [novelId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-6"></div>
          <div className="h-6 bg-muted rounded w-1/2 mb-8"></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!novel) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">小說不存在</h1>
          <Button asChild>
            <Link to="/novels">返回小說列表</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 返回按鈕 */}
      <Button variant="ghost" asChild className="mb-6">
        <Link to={`/novels/${novelId}`}>
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          返回小說詳情
        </Link>
      </Button>

      {/* 頁面標題 */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">{novel.title} - 角色介紹</h1>
        <p className="text-muted-foreground">
          {characters.length > 0 ? `共 ${characters.length} 個角色` : '暫無角色資訊'}
        </p>
      </div>

      {/* 角色列表 */}
      {characters.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {characters.map((character) => (
            <Card key={character.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                {character.image_url ? (
                  <img 
                    src={character.image_url} 
                    alt={character.name}
                    className="w-24 h-24 rounded-full object-cover mx-auto mb-4"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <UserIcon className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
                <CardTitle>{character.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center leading-relaxed">
                  {character.description || '暫無角色描述'}
                </CardDescription>
                
                <div className="mt-4 text-xs text-muted-foreground text-center">
                  創建時間：{new Date(character.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <UserIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">暫無角色資訊</h2>
          <p className="text-muted-foreground mb-6">
            這部小說還沒有添加角色介紹
          </p>
          <Button asChild>
            <Link to={`/novels/${novelId}`}>
              返回小說詳情
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
};

export default CharacterListPage;

