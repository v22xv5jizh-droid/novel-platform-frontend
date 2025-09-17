import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpenIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

const NovelListPage = () => {
  const [novels, setNovels] = useState([]);
  const [filteredNovels, setFilteredNovels] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNovels = async () => {
      try {
        const response = await axios.get('/api/novels');
        setNovels(response.data);
        setFilteredNovels(response.data);
      } catch (error) {
        console.error('Failed to fetch novels:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNovels();
  }, []);

  useEffect(() => {
    const filtered = novels.filter(novel =>
      novel.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      novel.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      novel.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredNovels(filtered);
  }, [searchTerm, novels]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-8">小說列表</h1>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-muted rounded w-full mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3 mb-4"></div>
                  <div className="h-10 bg-muted rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">小說列表</h1>
        <p className="text-muted-foreground mb-6">
          探索精彩的互動小說世界
        </p>
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="搜尋小說標題、作者或內容..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10"
          />
        </div>
      </div>

      {filteredNovels.length === 0 ? (
        <div className="text-center py-12">
          <BookOpenIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">
            {searchTerm ? '找不到相關小說' : '暫無小說'}
          </h2>
          <p className="text-muted-foreground">
            {searchTerm ? '請嘗試其他關鍵字' : '敬請期待更多精彩內容'}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 text-sm text-muted-foreground">
            找到 {filteredNovels.length} 部小說
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNovels.map((novel) => (
              <Card key={novel.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="line-clamp-2">{novel.title}</CardTitle>
                  <CardDescription>作者：{novel.author}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {novel.description}
                  </p>
                  <div className="flex flex-col gap-2">
                    <Button asChild className="w-full">
                      <Link to={`/novels/${novel.id}`}>
                        <BookOpenIcon className="w-4 h-4 mr-2" />
                        開始閱讀
                      </Link>
                    </Button>
                    <Button variant="outline" asChild className="w-full">
                      <Link to={`/novels/${novel.id}/characters`}>
                        查看角色
                      </Link>
                    </Button>
                  </div>
                  
                  <div className="mt-4 text-xs text-muted-foreground">
                    創建時間：{new Date(novel.created_at).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default NovelListPage;

